//# weapons/secret-6.js — what the secret guns do, drawn: the line and the hole in the wall, the mace in the air, breath, frost, ice figures and splinters, the arc, the burst, hair on end; the live lights on the guns; the bars beside the ammunition (Dec 25, 2026)
// Three layers of the world picture: arsDrawS on the ground (with the wet patches, bcDrawS), arsDraw among everybody (with the
// flames, fhDraw), arsTop over the night (with the button labels, gbTop): what shines. Lights on dark maps: arsLights (fhLights).
const arsNow = () => performance.now() / 1000;
const arsR = (i, s) => hsh(i, s, 77);                        // the same random number for the same i and s
const ARSTX = new Map();
function arsTx(k, w, h, f) { let c = ARSTX.get(k); if (c !== undefined) return c; c = null; if (typeof document != 'undefined' && document.createElement) try { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (g && g.fillRect) f(g, w, h); else c = null } catch (e) { c = null } ARSTX.set(k, c); return c }
// a soft round light, colour c
const arsGlowT = c => arsTx('glow' + c, 64, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32), h = pxC(c).join(); q.addColorStop(0, 'rgba(' + h + ',1)'); q.addColorStop(.3, 'rgba(' + h + ',.45)'); q.addColorStop(1, 'rgba(' + h + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64) });
function arsGlow(x, y, r, c, a) { const T = arsGlowT(c); if (!T || !(a > 0)) return; const a0 = X.globalAlpha, o0 = X.globalCompositeOperation; X.globalCompositeOperation = 'lighter'; X.globalAlpha = a0 * Math.min(1, a); X.drawImage(T, x - r, y - r, r * 2, r * 2); X.globalAlpha = a0; X.globalCompositeOperation = o0 }
const arsSee = (x, y, m) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m;
// a jagged line from a to b that looks different with every seed; amp = how far it strays
function arsBolt(x0, y0, x1, y1, amp, sd) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.min(24, d / 9 | 0)), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1), L = [[x0, y0]]; let o = 0;
  for (let i = 1; i < n; i++) { const u = i / n; o = o * .45 + (arsR(i, sd) - .5) * 2 * amp; const w = o * Math.min(1, Math.sin(Math.PI * u) * 1.6); L.push([x0 + (x1 - x0) * u + nx * w, y0 + (y1 - y0) * u + ny * w]) } L.push([x1, y1]); return L }
function arsLine(L, c, w, a) { X.globalAlpha = a; X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) X.lineTo(L[i][0], L[i][1]); X.stroke() }

// ---------- on the ground: frost ----------
const arsFrostT = v => arsTx('frost' + v, 76, 46, (g, w, h) => {
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const r = Math.hypot((x - w / 2 + 1) / (w / 2), (y - h / 2 + 1) / (h / 2)), n = fbm(x * .9 + 40, y * 1.3 + 40, 300 + v * 17), a = (1 - r) * 1.7 + (n - .5) * 1.9; if (a < .1) continue; const c = a > 1.05 ? ['#e8f7ff', .85] : a > .7 ? ['#c4e6fa', .74] : a > .38 ? ['#9ccdea', .58] : ['#7fb9dc', hsh(x, y, v) < .55 ? .4 : 0]; g.globalAlpha = c[1]; g.fillStyle = c[0]; g.fillRect(x, y, 2, 2) }
  g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const x = 16 + hsh(i, v, 5) * 44 | 0, y = 10 + hsh(i, v, 6) * 26 | 0, l = 2 + (hsh(i, v, 7) * 3 | 0); g.globalAlpha = .9; for (let k = -l; k <= l; k++) { g.fillRect(x + k, y, 1, 1); if (Math.abs(k) < l) { g.fillRect(x, y + k, 1, 1); g.fillRect(x + k * .7 | 0, y + k * .7 | 0, 1, 1); g.fillRect(x + k * .7 | 0, y - k * .7 | 0, 1, 1) } } } g.globalAlpha = 1 });
function arsDrawS() {
  if (ARSFR.length) { X.save(); X.imageSmoothingEnabled = false; for (const f of ARSFR) { if (!arsSee(f.x, f.y, 50)) continue; const T = arsFrostT(f.s % 6); if (!T) continue; const k = f.r / 30 * (.7 + .3 * Math.min(1, f.t / .3)); X.globalAlpha = Math.min(1, f.t / .25) * Math.min(1, f.l / 1.6) * .72; X.drawImage(T, Math.round(f.x - 38 * k), Math.round(f.y - 23 * k), 76 * k, 46 * k) } X.restore(); X.globalAlpha = 1 }
}
{ const d0 = bcDrawS; bcDrawS = function () { d0.apply(this, arguments); try { arsDrawS() } catch (e) { arsErr('ground', e); X.globalAlpha = 1 } } }

// ---------- the mace, turned any way (its middle at x, y) ----------
function arsMaceAt(g, c, x, y, a, k, al, fl) { if (!c) return; g.save(); g.imageSmoothingEnabled = false; g.globalAlpha *= al; g.translate(x, y); g.rotate(a); g.scale(k, k * (fl || 1)); g.drawImage(c, -21, -10.5); g.restore() }
// the gun's picture as player p sees it (his camo), as a canvas
const ARSIC = {};
function arsImgOf(i, cm) { cm = cm || 0; if (!cm) return arsImg(i); const fr = CAMO[cm] && CAMO[cm].an ? gunFr() & 7 : 0, key = i + '_' + cm + '_' + fr; if (ARSIC[key]) return ARSIC[key]; const A = crGunArt(i, cm, fr); if (!A) return null; try { const c = document.createElement('canvas'); c.width = A.w; c.height = A.h; const g = c.getContext('2d'), m = g.createImageData(A.w, A.h); m.data.set(A.d); g.putImageData(m, 0, 0); return ARSIC[key] = c } catch (e) { return null } }
function arsMaceDraw(M, t) {
  const y = M.y - M.h, n = M.n; X.fillStyle = 'rgba(0,0,0,' + (.28 - Math.min(.14, M.h / 260)) + ')'; X.beginPath(); X.ellipse(M.x, M.y + 21, 11, 4, 0, 0, 7); X.fill();
  // where the head has just been: a crescent of gold, hotter with every catch
  const hd = (q, k) => [q[0] + Math.cos(q[2]) * 10 * k, q[1] + Math.sin(q[2]) * 10 * k]; X.save(); X.lineCap = 'round'; const L = M.T.concat([[M.x, y, M.sp]]); for (const q of [0, 1]) for (let i = 1; i < L.length; i++) { const a = hd(L[i - 1], 1), b = hd(L[i], 1), u = i / L.length; X.globalCompositeOperation = q ? 'lighter' : 'source-over'; X.globalAlpha = q ? .06 + .2 * u : .1 + .42 * u; X.strokeStyle = q ? '#ffe9b0' : n > 2 ? '#fff3cc' : n ? '#ffd86a' : '#f0a92e'; X.lineWidth = (q ? 1 : 2) + (q ? 4 : 8) * u; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke() } X.restore();
  const c = arsImgOf(M.g, M.p.ac && cmOf(M.p.ac, M.g) || 0); for (let i = Math.max(0, M.T.length - 3); i < M.T.length; i++) arsMaceAt(X, c, M.T[i][0], M.T[i][1], M.T[i][2], 1.12, .1 + .08 * (i - M.T.length + 3), M.dir); arsMaceAt(X, c, M.x, y, M.sp, 1.12, 1, M.dir); if (n) arsGlow(M.x, y, 26 + 5 * n, '#ffdf8a', .25 + .1 * n);
}
// ---------- splinters, breath ----------
const ARSSC = [['#e9f9ff', '#a8d8ec'], ['#bfe6f5', '#6fb4d2'], ['#ffffff', '#c6e8f6']];
function arsShards() { for (const s of ARSSD) { if (!arsSee(s.x, s.y, 20)) continue; const a = Math.min(1, (s.T - s.t) / .45), y = s.y - s.h; if (s.h > 2) { X.globalAlpha = .2 * a; X.fillStyle = '#000'; X.fillRect(s.x - s.s * .7, s.y - 1, s.s * 1.4, 2) } X.save(); X.globalAlpha = a; X.translate(s.x, y); X.rotate(s.r); X.scale(1, s.h > 0 ? 1 : .55); const q = s.s, C = ARSSC[s.k]; X.fillStyle = C[1]; X.beginPath(); X.moveTo(-q, -q * .4); X.lineTo(q * 1.1, -q * .7); X.lineTo(q * .5, q); X.lineTo(-q * .6, q * .6); X.fill(); X.fillStyle = C[0]; X.beginPath(); X.moveTo(-q, -q * .4); X.lineTo(q * 1.1, -q * .7); X.lineTo(0, q * .25); X.fill(); X.restore() } X.globalAlpha = 1 }
const arsPuffT = () => arsTx('puff', 40, 40, g => { for (let y = 0; y < 40; y += 2) for (let x = 0; x < 40; x += 2) { const r = Math.hypot(x - 19, y - 19) / 19, n = fbm(x, y, 41), a = (1 - r) * 1.25 + (n - .5) * .7; if (a <= .06) continue; g.globalAlpha = Math.min(.95, a * 1.15); g.fillStyle = a > .8 ? '#f4fbff' : a > .45 ? '#d3ecfb' : '#a6d3ee'; g.fillRect(x, y, 2, 2) } g.globalAlpha = 1 });
function arsBreath() {
  if (!ARSBR.length) return; const T = arsPuffT(); X.save(); X.imageSmoothingEnabled = false; for (const b of ARSBR) { const u = b.t / b.l; if (b.k) { X.globalAlpha = Math.min(1, (1 - u) * 2); X.fillStyle = '#ffffff'; const x = Math.round(b.x + Math.sin(b.ph + b.t * 14) * 3), y = Math.round(b.y); X.fillRect(x - 1, y, 3, 1); X.fillRect(x, y - 1, 1, 3); continue } const s = (8 + 46 * Math.pow(u, .8)) * b.s; X.globalAlpha = .5 * Math.min(1, u * 9) * Math.pow(1 - u, .75); if (T) X.drawImage(T, Math.round(b.x - s / 2), Math.round(b.y - s / 2), Math.round(s), Math.round(s)); else { X.fillStyle = '#dff4ff'; X.fillRect(b.x - s / 2, b.y - s / 2, s, s) } } X.restore(); X.globalAlpha = 1;
}
// ---------- an ice figure: the zombie as it stood, in blue and white, a shell round it, icicles, a mound of frost at its feet ----------
// what a zombie looks like at this moment, into g with the middle of its feet at 0, 0: its frame of the sheet (zFr), or for those
// that draw themselves (the secret base's own, z.hrr) their stamp
const arsStampBy = z => z.hrr && typeof hrrStamp == 'function';
function arsStamp(g, z, F) { if (arsStampBy(z)) { hrrStamp(g, z); return } const f = F.f; g.save(); g.scale(F.fl, 1); g.drawImage(F.img || SPR, f[0], f[1], f[2], f[3], Math.round(-F.w / 2), Math.round(-F.h), Math.round(F.w), Math.round(F.h)); g.restore() }
function arsFrame(z) { if (arsStampBy(z)) { const q = typeof hrrStampBox == 'function' ? hrrStampBox(z) : [84, 68, 0]; return { w: q[0], h: q[1], dn: q[2], fl: 1, by: z.y + 18, by0: z.y + 16, own: 1 } } let F = null; try { F = zFr(z, ZT[z.t]) } catch (e) {} return F && F.f ? F : null }
function arsIce(z) {
  const F = arsFrame(z); if (!F) return null; if (!F.own) z.icF = F; const R = { F, dy: F.by - z.y, d0: F.by0 - z.y, cv: null, ox: 0, oy: 0, ck: [] };
  if (typeof document == 'undefined' || !document.createElement) return R;
  try {
    const w = Math.ceil(F.w) + 22, h = Math.ceil(F.h) + (F.dn || 0) + 20, ox = w >> 1, oy = Math.ceil(F.h) + 8, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.translate(ox, oy); arsStamp(g, z, F); g.setTransform(1, 0, 0, 1, 0, 0);
    const D = g.getImageData(0, 0, w, h), d = D.data, on = new Uint8Array(w * h), sd = Math.random() * 9999 | 0, RP = [[28, 84, 124], [58, 132, 176], [112, 184, 218], [178, 224, 242], [232, 249, 255]];
    for (let i = 0; i < w * h; i++) on[i] = d[i * 4 + 3] > 90 ? 1 : 0; const O = new Uint8ClampedArray(w * h * 4), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x], put = (x, y, r, gg, b, a) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; if (a < O[i + 3] && O[i + 3] > 200) return; O[i] = r; O[i + 1] = gg; O[i + 2] = b; O[i + 3] = a };
    let x0 = w, x1 = 0, yb = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > yb) yb = y } const cx = (x0 + x1) / 2;
    // the shell: two pixels of clear ice, its rim light above and dark below
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (at(x, y)) continue; let m = 9, vx = 0, vy = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (at(x + i, y + j)) { const q = Math.hypot(i, j); if (q < m) { m = q; vx = i; vy = j } } const lim = 2.1 + (hsh(x >> 1, y >> 1, sd) < .3 ? .9 : 0); if (m > lim) continue; const rim = m > lim - 1; if (rim) { const up = vy > 0 || vx > 0 && vy >= 0; put(x, y, up ? 240 : 92, up ? 252 : 162, up ? 255 : 196, 225) } else put(x, y, 186, 228, 243, 165) }
    // the body: its own light and shade in the colours of ice, streaks of light across it
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!at(x, y)) continue; const i = (y * w + x) * 4; let l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; l = Math.min(1, .12 + Math.pow(l, .8) * 1.02); const s = (x * 2 + y + (sd & 31)) % 29; if (s < 3) l += .24; else if (s < 5) l += .1; if (!at(x, y - 1)) l += .28; const q = Math.min(3.999, Math.max(0, l * 4)), k = q | 0, t = q - k, A = RP[k], B = RP[k + 1]; put(x, y, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t, 255) }
    // icicles from whatever hangs over nothing
    for (let x = x0; x <= x1; x++) for (let y = 4; y < yb - 6; y++) if (at(x, y) && !at(x, y + 1) && hsh(x, y, sd) < .3) { let fr_ = 0; for (let k = 1; k < 12; k++) if (at(x, y + k)) { fr_ = k; break } const n = 2 + (hsh(x, y, sd + 1) * 5 | 0); if (fr_ && fr_ < n + 2) continue; for (let k = 1; k <= n; k++) put(x, y + k, k < 3 ? 214 : 240, k < 3 ? 241 : 252, 255, 240) }
    // the mound
    const rx = (x1 - x0) * .46 + 3; for (let y = yb - 3; y < Math.min(h, yb + 5); y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) { const q = Math.hypot((x - cx) / rx, (y - yb - .5) / 4) + (hsh(x >> 1, y, sd) - .5) * .35; if (q < 1) { const e = q > .72; put(x, y, e ? 178 : 244, e ? 218 : 252, e ? 236 : 255, 255) } }
    const im = g.createImageData(w, h); im.data.set(O); g.putImageData(im, 0, 0); R.cv = c; R.ox = ox; R.oy = oy;
    // where it will crack
    for (let k = 0; k < 5; k++) { let x = cx + (hsh(k, sd, 2) - .5) * (x1 - x0) * .7, y = yb - 6 - hsh(k, sd, 3) * (yb - 16), a = hsh(k, sd, 4) * 6.283; const L = [[x, y]]; for (let i = 0; i < 6; i++) { a += (hsh(k * 9 + i, sd, 5) - .5) * 1.7; x += Math.cos(a) * 4.5; y += Math.sin(a) * 4.5; L.push([x, y]) } R.ck.push(L) }
  } catch (e) { R.cv = null } return R;
}
function arsIceDraw(z) {
  const I = z.icp; if (!I || !I.cv) return 0; const q = Math.max(z.icc || 0, z.ice < .8 ? 1 - z.ice / .8 : 0), sh = q > .3 ? (Math.random() - .5) * 2.4 * q : 0, x = Math.round(z.x + sh), y = Math.round(z.y + I.dy); X.fillStyle = 'rgba(20,50,70,.3)'; X.beginPath(); X.ellipse(z.x, z.y + I.d0 - 1, Math.min(24, I.F.w * .36), 4, 0, 0, 7); X.fill(); const sm = X.imageSmoothingEnabled; X.imageSmoothingEnabled = false; X.drawImage(I.cv, x - I.ox, y - I.oy);
  if (q > .05) { X.save(); X.translate(x - I.ox, y - I.oy); X.lineWidth = 1; const n = q * I.ck.length * 6; let k = 0; for (const L of I.ck) for (let i = 1; i < L.length; i++, k++) { if (k > n) break; X.strokeStyle = '#1d5878'; X.globalAlpha = .85; X.beginPath(); X.moveTo(L[i - 1][0], L[i - 1][1]); X.lineTo(L[i][0], L[i][1]); X.stroke(); X.strokeStyle = '#ffffff'; X.globalAlpha = .6; X.beginPath(); X.moveTo(L[i - 1][0] + 1, L[i - 1][1]); X.lineTo(L[i][0] + 1, L[i][1]); X.stroke() } X.restore() }
  // a glint that wanders over it
  const t = arsNow() * .55 + (z.ph || 0), u = t % 1; if (u < .5) { const a = Math.sin(u * 6.283), gw = Math.min(56, I.F.w), gx = x - gw * .22 + gw * .44 * u * 2, gy = y - Math.min(64, I.F.h) * (.86 - .4 * u); X.globalAlpha = a; X.fillStyle = '#ffffff'; X.fillRect(Math.round(gx) - 2, Math.round(gy), 5, 1); X.fillRect(Math.round(gx), Math.round(gy) - 2, 1, 5) } X.globalAlpha = 1; X.imageSmoothingEnabled = sm; return 1;
}
// somebody cold, or in the arc: his own picture once more over him, in one colour
let ARSSX = null;
function arsTint(z, col, al, jx) {
  const T = ZT[z.t]; if (T.boss || T.sv || z.mbo || typeof document == 'undefined') return; const F = arsFrame(z); if (!F) return; const w = Math.ceil(F.w) + 4, h = Math.ceil(F.h) + (F.dn || 0) + 8, fy = Math.ceil(F.h) + 3;
  if (!ARSSX) { const c = document.createElement('canvas'); c.width = 264; c.height = 224; ARSSX = { c, g: c.getContext('2d') } } if (!ARSSX.g || w > 264 || h > 224) return; const g = ARSSX.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false; g.translate(w >> 1, fy); arsStamp(g, z, F); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, w, h);
  X.save(); X.globalAlpha = al; X.imageSmoothingEnabled = false; X.drawImage(ARSSX.c, 0, 0, w, h, Math.round(z.x) + jx - (w >> 1), Math.round(F.by) - fy, w, h); X.restore();
}
// round the drawing of every zombie (secret-late.js): ice instead of it, white over it, blue light on it
function arsZ(z, draw) {
  if (z.ice > 0 && z.icp) { if (arsIceDraw(z)) return; return draw() }
  const zp = z.zap > 0; if (zp) { X.save(); X.translate((Math.random() - .5) * 3, (Math.random() - .5) * 2) } try { draw() } finally { if (zp) X.restore() }
  if (z.ich > .06 && !(z.ice > 0)) { arsTint(z, z.ich > .75 ? '#a5dcff' : z.ich > .4 ? '#86ccfb' : '#6db9f0', Math.min(.72, .14 + z.ich * .6), 0); if (Math.random() < .05 * z.ich) pt.push({ x: z.x + (Math.random() - .5) * 16, y: z.y - 4 - Math.random() * 22, vx: 0, vy: 14, l: .5, c: '#eefaff' }) }
  if (zp) { arsTint(z, Math.random() < .5 ? '#ffffff' : '#7fd0ff', .34 + Math.random() * .3, 0); const k = arsRad(z), sd = arsNow() * 30 | 0; X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { const a = arsR(i, sd) * 6.283, b = a + 1 + arsR(i, sd + 3) * 2; arsLine(arsBolt(z.x + Math.cos(a) * k, z.y - 6 + Math.sin(a) * k * 1.4, z.x + Math.cos(b) * k, z.y - 6 + Math.sin(b) * k * 1.4, 4, sd + i * 7), '#bfe8ff', 1.2, .9) } X.restore(); X.globalAlpha = 1 }
  // a mini-boss: frost over it as it gets colder, flying off it while the armour is brittle
  if (z.mbo && (z.ich > .15 || z.brt > 0) && Math.random() < .35) { const D = z.mbo.D; pt.push({ x: z.x + (Math.random() - .5) * D.w * .8, y: z.y + (D.fy || 0) - Math.random() * D.h, vx: (Math.random() - .5) * 20, vy: 12 + Math.random() * 20, l: .5, c: Math.random() < .5 ? '#ffffff' : '#bfe6f5' }) }
  // frost grows on its body
  if (z.mbo && (z.ich > .12 || z.brt > 0)) { const D = z.mbo.D, sd = (z.x0_ == null ? (z.x0_ = Math.random() * 1e4 | 0) : z.x0_), y0 = z.y + (D.fy || 0) - (z.mbo.lift || 0), q = z.brt > 0 ? 1 : Math.min(1, z.ich), n = Math.ceil(q * 9); X.save(); X.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const T = arsFrostT(i % 6), g = Math.min(1, q * 9 - i), w = D.w * (.2 + .12 * arsR(i, sd + 7)) * (.5 + .5 * g); if (!T) break; X.globalAlpha = .85 * g; X.drawImage(T, Math.round(z.x + (arsR(i, sd) - .5) * D.w * .46 - w / 2), Math.round(y0 - D.h * (.16 + .62 * arsR(i, sd + 3)) - w * .3), w, w * .62) } X.restore(); X.globalAlpha = 1 }
  if (z.brt > 0 && z.mbo) { const D = z.mbo.D, sd = (z.ph || 1) * 97 | 0, y0 = z.y + (D.fy || 0); X.save(); X.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const x = z.x + (arsR(i, sd) - .5) * D.w * .6, y = y0 - D.h * (.25 + .55 * arsR(i, sd + 1)), L = arsBolt(x, y, x + (arsR(i, sd + 2) - .5) * 34, y + 18 + arsR(i, sd + 3) * 12, 6, sd + i); arsLine(L, '#e9faff', 2.2, .75); arsLine(L, '#2f86ad', .9, .9) } X.restore(); X.globalAlpha = 1 }
}
// ---------- the line ----------
function arsBeam(b, top) {
  const k = b.t < .07 ? 1 : Math.max(0, 1 - (b.t - .07) / (b.T - .07)), ca = Math.cos(b.a), sa = Math.sin(b.a), L = [[b.x0, b.y0], [b.x1, b.y1]]; X.save(); X.lineCap = 'round'; X.lineJoin = 'round'; X.globalCompositeOperation = 'lighter';
  if (top) { arsLine(L, '#a9dcff', 30 * (.4 + .6 * k), .16 * k); arsLine(L, '#ffffff', 5 * k + 1, .55 * k); X.restore(); return }
  arsLine(L, '#5fb4ff', 60 * k + 6, .09 * k); arsLine(L, '#9fdcff', 26 * k + 3, .28 * k); arsLine(L, '#ffffff', (b.t < .07 ? 13 : 9 * k) + 1, Math.min(1, k * 1.2));
  const d = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), n = Math.max(4, d / 16 | 0), am = 4 + b.t * 46; for (const s of [-1, 1]) { const Q = []; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(i * .62 + b.t * 26) * s * am + (arsR(i, b.sd + s) - .5) * 5; Q.push([b.x0 + (b.x1 - b.x0) * u - sa * w, b.y0 + (b.y1 - b.y0) * u + ca * w]) } arsLine(Q, '#bfe8ff', 1.6, .75 * k) }
  // the air torn aside: rings along the line, growing
  X.globalCompositeOperation = 'source-over'; const m = Math.max(1, Math.floor(d / 70)); for (let i = 0; i < m; i++) { const u = (i + .5) / m, r = 5 + Math.pow(b.t, .7) * 74 * (.7 + .3 * arsR(i, b.sd)); X.globalAlpha = .34 * k; X.strokeStyle = '#ffffff'; X.lineWidth = 1.6; X.beginPath(); X.ellipse(b.x0 + (b.x1 - b.x0) * u, b.y0 + (b.y1 - b.y0) * u, r * .26, r, b.a, 0, 7); X.stroke() }
  X.restore();
}
// the hole: a round of light on the wall's face, hot at first, an orange rim that cools. On a map that stands up it lies on the face
// (nothing of it shows when the wall turns its back to us)
// under a roof that is not lifted at this moment (world/perspective.js, pvFade): nothing in there is seen
const arsRoofed = (x, y) => !!(HS && HS.PV && HS.PV.R && HS.PV.R.some(r => !r.nv && !r.op && r.a > .35 && r.F.in(x, y, 0)));
function arsHole(h) {
  if (!arsSee(h.x, h.y, 60) || arsRoofed(h.x + h.n[0] * 8, h.y + h.n[1] * 8)) return; const u = h.t / h.T, pv = HS && HS.PV, cx = cam.x + W / 2, cy = cam.y + H / 2 + (typeof PVK != 'undefined' ? PVK : 480), n = h.n, face = pv ? (cx - h.x) * n[0] + (cy - h.y) * n[1] > 0 : n[1] >= 0; if (!face) { if (h.t < .5) arsGlow(h.x, h.y, 34, '#ffd9a0', .8 * (1 - h.t * 2)); return }
  const gx = h.x + n[0], gy = h.y + (pv ? 18 : 0) + n[1], K = pv ? .036 : 0, x = gx + (gx - cx) * K, y = pv ? gy + (gy - cy) * K : gy - 10, r = 9.5, e1 = n[1] ? [r, 0] : [0, r * .9], e2 = pv ? [(gx - cx) / 1000 * r * 1.7, (gy - cy) / 1000 * r * 1.7] : n[1] ? [0, r * .85] : [r * .35, 0], al = Math.min(1, (1 - u) * 3), hot = Math.max(0, 1 - h.t / 1.1), P_ = (k, c, a) => { X.globalAlpha = a; X.fillStyle = c; X.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283, q = k * (.86 + .28 * arsR(i, h.sd)); X.lineTo(x + e1[0] * Math.cos(w) * q + e2[0] * Math.sin(w) * q, y + e1[1] * Math.cos(w) * q + e2[1] * Math.sin(w) * q) } X.fill() };
  P_(1.45, '#1a1210', .5 * al); P_(1.2, hot > .3 ? '#ffcf7a' : u < .5 ? '#ff8a2e' : '#9a3f1c', al); P_(.95, hot > .5 ? '#ffffff' : '#ffd9a0', al * Math.max(.0, 1 - u * 1.6)); P_(.8, hot > .6 ? '#ffffff' : '#2a140e', al * (hot > .6 ? 1 : .92)); if (hot <= .6) P_(.45, '#ffe9c0', al * Math.max(0, .75 - u)); arsGlow(x, y, 32 + 30 * hot, '#ffd08a', (.3 + .5 * hot) * al * (1 - u * .7)); X.globalAlpha = 1;
}
// ---------- the arc ----------
function arsArcDraw(p, top) {
  const A = p.ars; if (!A || !(A.ao > 0) || arsK(p.cur) != 'arc' || !alive(p)) return; const P0 = P; P = p; let mz; try { mz = muzzle() } catch (e) { P = P0; return } P = P0; const sd = arsNow() * 26 | 0, q = Math.min(1, A.ao / .08); X.save(); X.lineCap = 'round'; X.lineJoin = 'round'; X.globalCompositeOperation = 'lighter'; let a = { x: mz.x, y: mz.y };
  const bolt = (b, i, w) => { const d = Math.hypot(b.x - a.x, b.y - a.y), am = 5 + Math.min(13, d * .07), L = arsBolt(a.x, a.y, b.x, b.y, am, sd * 13 + i * 5); if (top) { arsLine(L, '#6fb8ff', 8 * w, .16 * q); arsLine(L, '#ffffff', 1.3 * w, .5 * q); return } arsLine(L, '#2f7dff', 11 * w, .13 * q); arsLine(L, '#7fd0ff', 3.6 * w, .75 * q); arsLine(arsBolt(a.x, a.y, b.x, b.y, am * 1.7, sd * 13 + i * 5 + 101), '#9fdcff', 1.5 * w, .6 * q); arsLine(L, '#ffffff', 1.6 * w, .95 * q);
    if (L.length > 5) { const m = L[2 + (arsR(i, sd) * (L.length - 4) | 0)], u = arsR(i, sd + 9) * 6.283, l = 10 + arsR(i, sd + 5) * 20; arsLine(arsBolt(m[0], m[1], m[0] + Math.cos(u) * l, m[1] + Math.sin(u) * l, 5, sd + i * 31), '#bfe8ff', 1.1, .7 * q) } };
  const H_ = (A.L || []).filter(z => z.hp > 0 || z.zap > 0); if (H_.length) H_.forEach((z, i) => { const b = { x: z.x, y: z.y - 5 }; bolt(b, i, Math.max(.55, 1 - i * .07)); if (!top) arsGlow(b.x, b.y, 20 + 8 * arsR(i, sd + 2), '#8fd0ff', .55 * q); a = b }); else if (A.gx != null) { bolt({ x: A.gx, y: A.gy }, 1, .7); if (!top && Math.random() < .5) pt.push({ x: A.gx, y: A.gy, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, l: .2, c: '#bfe8ff' }) }
  if (!top) arsGlow(mz.x, mz.y, 18 + 10 * (A.heat || 0) + 5 * arsR(1, sd), A.heat > .7 ? '#ffd0a0' : '#8fd0ff', .7 * q); X.restore(); X.globalAlpha = 1;
}
function arsRing2(r) { const u = r.t / r.T, R = r.r * Math.sqrt(u), k = 1 - u, sd = arsNow() * 30 | 0; X.save(); X.lineJoin = 'round'; X.globalCompositeOperation = 'lighter'; arsGlow(r.x, r.y, R * 1.15 + 20, '#8fd0ff', .7 * k); for (let q = 0; q < 2; q++) { const L = []; for (let i = 0; i <= 34; i++) { const a = i / 34 * 6.283, w = R * (1 + (arsR(i % 34, sd + q * 5) - .5) * .16); L.push([r.x + Math.cos(a) * w, r.y + Math.sin(a) * w * .8]) } if (!q) { X.globalCompositeOperation = 'source-over'; arsLine(L, '#2f86f0', 9 * k + 2, .5 * k); X.globalCompositeOperation = 'lighter' } arsLine(L, q ? '#ffffff' : '#7fd0ff', q ? 1.8 : 6 * k + 1, (q ? .95 : .5) * k) } X.restore(); X.globalAlpha = 1 }
// a swing: the crescent the head of the mace cuts, bright where it is now
function arsSwing2(p) { const w = p.ars && p.ars.sw; if (!w || !alive(p)) return; const u = Math.min(1, w.t / w.T), f = u < .5 ? 1 : Math.max(0, 1 - (u - .5) / .3); if (f <= 0) return; const x = p.x + Math.cos(w.a) * 3, y = p.y - 4, m = 18, a0 = arsSwA(w, 0), a1 = arsSwA(w, u), r1 = 52, th = q => 3 + 24 * Math.sqrt(q); X.save(); for (let i = 0; i < m; i++) { const q0 = i / m, q1 = (i + 1) / m, b0 = a0 + (a1 - a0) * q0, b1 = a0 + (a1 - a0) * q1, r0 = r1 - th(q1); X.globalAlpha = .88 * f * Math.pow(q1, .9); X.fillStyle = q1 > .82 ? '#fff6d8' : q1 > .55 ? '#ffd75e' : q1 > .28 ? '#f2a930' : '#b86f1c'; X.beginPath(); X.moveTo(x + Math.cos(b0) * (r1 - th(q0)), y + Math.sin(b0) * (r1 - th(q0))); X.lineTo(x + Math.cos(b0) * r1, y + Math.sin(b0) * r1); X.lineTo(x + Math.cos(b1) * r1, y + Math.sin(b1) * r1); X.lineTo(x + Math.cos(b1) * r0, y + Math.sin(b1) * r0); X.fill() } X.restore(); X.globalAlpha = 1 }

// ---------- the layers ----------
function arsDraw() {
  const t = arsNow(); if (ARSSD.length) arsShards(); for (const M of ARSMC) if (arsSee(M.x, M.y, 60)) arsMaceDraw(M, t); arsBreath(); for (const b of ARSBM) arsBeam(b); for (const p of PL) arsArcDraw(p); for (const r of ARSRG) arsRing2(r); for (const p of PL) arsSwing2(p);
}
{ const d0 = fhDraw; fhDraw = function () { d0.apply(this, arguments); try { arsDraw() } catch (e) { arsErr('draw', e); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over' } } }
function arsTop() {
  for (const h of ARSHL) arsHole(h); for (const b of ARSBM) arsBeam(b, 1); for (const p of PL) arsArcDraw(p, 1);
  // the mace on its way back: a ring closing in on his hand, white when a press counts
  for (const M of ARSMC) { if (!M.ph || M.p.cur !== M.g) continue; const e = arsEta(M), N = ARSN.mace, p = M.p; if (e > .75) continue; const ok = e <= N.win, r = 13 + e * 86; X.globalAlpha = M.pr != null ? .25 : ok ? 1 : .55; X.strokeStyle = '#1a1206'; X.lineWidth = ok ? 5 : 3.4; X.beginPath(); X.arc(p.x, p.y - 8, r, 0, 7); X.stroke(); X.strokeStyle = M.pr != null ? '#8a7a55' : ok ? '#ffffff' : '#ffcf5a'; X.lineWidth = ok ? 3 : 1.8; X.beginPath(); X.arc(p.x, p.y - 8, r, 0, 7); X.stroke(); X.globalAlpha = 1 }
}
{ const g0 = gbTop; gbTop = function () { g0.apply(this, arguments); try { arsTop() } catch (e) { arsErr('top', e); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over' } } }
// on dark maps all of it gives light
function arsLights(S) {
  for (const b of ARSBM) { const k = Math.max(0, 1 - b.t / b.T), d = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), n = Math.max(1, Math.min(7, Math.ceil(d / 170))); for (let i = 0; i <= n; i++) S.push({ x: b.x0 + (b.x1 - b.x0) * i / n, y: b.y0 + (b.y1 - b.y0) * i / n, r: 190, c: '#cfeaff', i: k }) }
  for (const h of ARSHL) S.push({ x: h.x + h.n[0] * 12, y: h.y + h.n[1] * 12 + 14, r: 60 + 70 * Math.max(0, 1 - h.t), c: '#ffb566', i: Math.max(0, 1 - h.t / h.T) });
  for (const M of ARSMC) S.push({ x: M.x, y: M.y + 8, r: 58 + 10 * M.n, c: '#ffcf6a', i: .6 }); for (const r of ARSRG) S.push({ x: r.x, y: r.y, r: 300, c: '#8fc8ff', i: 1 - r.t / r.T });
  for (const p of PL) { const A = p.ars; if (!A || !alive(p)) continue; const c = Math.cos(p.a), s = Math.sin(p.a); if (A.ch > 0) S.push({ x: p.x + c * 34, y: p.y + s * 34, r: 40 + 70 * A.ch, c: '#8fd8ff', i: .35 + .5 * A.ch }); if (A.co > 0) S.push({ x: p.x + c * 90, y: p.y + s * 90, r: 130, c: '#d6f0ff', i: .42 });
    if (A.ao > 0) { const f = .72 + .28 * Math.random(); S.push({ x: p.x + c * 36, y: p.y + s * 36, r: 170, c: '#6fb4ff', i: f }); (A.L || []).slice(0, 8).forEach((z, i) => S.push({ x: z.x, y: z.y, r: 120 - i * 5, c: '#6fb4ff', i: f * (1 - i * .06) })) } }
}
{ const l0 = fhLights; fhLights = function (S) { l0.apply(this, arguments); try { arsLights(S) } catch (e) { arsErr('lights', e) } } }

// ---------- on the gun in his hands ----------
// a point of the gun's picture (its own pixels) in the world, for a pose P0 of player p (chars/rig.js, crSnap)
function arsPt(p, P0, x, y) { const B = ARSB[P0.gun], g = P0.g0; if (!B || !g || !CRGX[P0.gun] || CRGX[P0.gun].b.d !== B.b.d) return null; const hh = g.b.h, fy = Math.cos(P0.qa) < 0, yy = g.arsT ? g.p[1] + (y - 8) * .6 : hh === B.b.h ? y : y * hh / B.b.h, py = fy ? hh - g.p[1] : g.p[1], u = x - g.p[0], w = (fy ? hh - yy : yy) - py, c = Math.cos(P0.qa), s = Math.sin(P0.qa); return [Math.round(p.x) - CRAX + P0.G[0] + u * c - w * s, Math.round(crFeet(p)) - CRAY + P0.G[1] + u * s + w * c] }
const arsBetw = (a, b, c, w, al) => { X.globalAlpha = al; X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke() };
// what is lit on it: coils and the gap between the rails; the heat gauge and the spark between the prongs; mist out of the horn
function arsOn(p) {
  const A = p.ars, k = WP[p.cur].sg; if (!A && k != 'cold' || k == 'mace') return; let P0; try { P0 = crPic(p).P0 } catch (e) { return } if (!P0 || P0.gun !== p.cur || P0.ng || P0.sw) return; const pt_ = (x, y) => arsPt(p, P0, x, y), t = arsNow(); if (!pt_(1, 1)) return; X.save(); X.lineCap = 'butt';
  if (k == 'rail') { const n = A.ch > 0 ? A.ch * 5 : p.fk > 0 ? 5 : 0; if (n > 0) { const cl_ = p.fk > 0 && !(A.ch > 0) ? p.fk / ARSN.rail.after : 1; arsBetw(pt_(17, 8), pt_(17 + 23 * Math.min(1, n / 5), 8), A.rdy ? '#dff6ff' : '#5cc4f0', 2, .95 * cl_); for (let i = 0; i < 5; i++) { if (n < i + .6) break; const f = (A.rdy ? .8 + .2 * Math.sin(t * 34 + i * 1.3) : 1) * cl_; arsBetw(pt_(19.5 + i * 4, 4.5), pt_(19.5 + i * 4, 12.5), '#ff9a3c', 2.2, f); arsBetw(pt_(19.5 + i * 4, 5.5), pt_(19.5 + i * 4, 10), '#ffe9b8', 1.1, f) } X.globalCompositeOperation = 'lighter'; const g_ = pt_(28, 8); arsGlow(g_[0], g_[1], 17, '#ff9a4a', .06 * n * cl_); if (A.rdy || p.fk > 0) { const m = pt_(42, 8); arsGlow(m[0], m[1], 12 + 2 * Math.sin(t * 30), '#bfeaff', .8 * cl_) } } }
  else if (k == 'arc') { const h = Math.min(1, A.heat || 0), a = pt_(9, 8), b = pt_(9 + 9 * h, 8), dead = A.dead > 0; if (h > .02) arsBetw(a, b, dead ? (Math.floor(t * 8) % 2 ? '#ff3a2a' : '#5a1a14') : h > .7 ? (Math.floor(t * 12) % 2 ? '#ffffff' : '#ff4a2a') : h > .4 ? '#ffd23a' : '#6fe08a', 2, 1); X.globalCompositeOperation = 'lighter';
    if (!dead && (A.ao > 0 || (t * 1.7 + (p.pi || 0)) % 1 < .12)) { const u = pt_(40, 4), v = pt_(40, 14), sd = t * 30 | 0; arsLine(arsBolt(u[0], u[1], v[0], v[1], 3.5, sd), '#bfe8ff', 1.4, .95); const c = pt_(40, 9); arsGlow(c[0], c[1], 10, '#7fc8ff', .55) } }
  else if (k == 'cold') { const c = pt_(38, 9); if (Math.random() < .16) ARSBR.push({ x: c[0], y: c[1] + 3, vx: Math.cos(p.a) * 12 + (Math.random() - .5) * 10, vy: 9 + Math.random() * 8, t: 0, l: .8, s: .35, k: 0, ph: 0 }) }
  X.restore(); X.globalAlpha = 1;
}
// charging: a thin line shows where it will go
function arsGuide(p) { const A = p.ars; if (!A || !(A.ch > .15) || arsK(p.cur) != 'rail') return; const P0 = P; P = p; let m; try { m = muzzle() } catch (e) { P = P0; return } P = P0; const E = arsRailRay(null, m.x, m.y, arsRailA(p, m)); X.save(); if (X.setLineDash) X.setLineDash([3, 7]); X.lineDashOffset = -arsNow() * 60; arsLine([[m.x, m.y], [E.x, E.y]], A.rdy ? '#ffffff' : '#8fd8ff', A.rdy ? 1.6 : 1, .16 + .4 * A.ch); if (X.setLineDash) X.setLineDash([]); X.restore(); X.globalAlpha = 1 }
// hair on end: spikes out of the top of the head in the hair's own colour, sparks between them
function arsHair(p) {
  const A = p.ars; if (!A || !(A.hair > 0) || !alive(p)) return; let P0; try { P0 = crPic(p).P0 } catch (e) { return } if (!P0) return; const J = P0.J, im = crImg(P0.D, P0.v); if (!im) return; const cw = J.cell[0], X0 = P0.col * cw, Y0 = P0.dir * J.cell[1], on = (x, y) => im.d[((Y0 + y) * im.w + X0 + x) * 4 + 3] > 0; let tp = 0; while (tp < 30 && ![...Array(cw).keys()].some(x => on(x, tp))) tp++; let a = cw, b = -1; for (let x = 0; x < cw; x++) if (on(x, tp + 4)) { a = Math.min(a, x); b = Math.max(b, x) } if (b < a) return;
  const bx = Math.round(p.x) - CRAX + P0.ox, by = Math.round(crFeet(p)) - CRAY + P0.oy, k = Math.min(1, A.hair / .5) * Math.min(1, (ARSN.arc.dead - A.hair) / .08 + .2), t = arsNow(), cx = (a + b) / 2, hw = (b - a) / 2 + .5, n = 9; const tip = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, rx = cx + u * hw * .92; let y = tp; while (y < tp + 14 && !on(Math.round(rx), y)) y++; let c = [90, 60, 40]; for (let q = 1; q < 6; q++) { const o = ((Y0 + y + q) * im.w + X0 + Math.round(rx)) * 4; if (im.d[o + 3] && im.d[o] + im.d[o + 1] + im.d[o + 2] > 90) { c = [im.d[o], im.d[o + 1], im.d[o + 2]]; break } } const an = -Math.PI / 2 + u * 1.05 + (arsR(i, t * 14 | 0) - .5) * .16, l = (7.5 + 3.5 * arsR(i, 5)) * k, x0 = bx + rx + .5, y0 = by + y + 1.5, x1 = x0 + Math.cos(an) * l, y1 = y0 + Math.sin(an) * l; tip.push([x1, y1]);
    for (const [w, col] of [[3, '#1a1210'], [1.4, 'rgb(' + c.join() + ')']]) { X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'butt'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke() } }
  if (Math.random() < .35) { const i = Math.random() * (n - 1) | 0; X.save(); X.globalCompositeOperation = 'lighter'; arsLine(arsBolt(tip[i][0], tip[i][1], tip[i + 1][0], tip[i + 1][1], 3, t * 40 | 0), '#bfe8ff', 1.3, .95); X.restore(); X.globalAlpha = 1 }
}
// ---------- beside the ammunition: how far charged, how warm; blue light over everything; the flash ----------
{ const h0 = amHud; amHud = function () { h0.apply(this, arguments); if (!P || mode != 'play' || !arsK(P.cur) || !P.ars) return; try { arsBar(P, P.ars) } catch (e) { arsErr('bar', e) } } }
function arsBar(p, A) {
  const k = WP[p.cur].sg, x = 10 + (amHud.x || 200) + 10, y = 58, w = 86; if (p.rl > 0) return; const box = () => { X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(x, y, w, 7) };
  if (k == 'rail' && A.ch > 0) { box(); for (let i = 0; i < 5; i++) { const on = A.ch * 5 >= i + .6; X.fillStyle = on ? A.rdy ? (Math.floor(arsNow() * 14) % 2 ? '#ffffff' : '#ffd9a0') : '#ffb060' : '#3a2a1c'; X.fillRect(x + 1 + i * 17, y + 1, 16, 5) } }
  else if (k == 'arc' && (A.heat > .01 || A.dead > 0)) { box(); const h = Math.min(1, A.heat); X.fillStyle = A.dead > 0 ? (Math.floor(arsNow() * 6) % 2 ? '#ff4a2a' : '#7a2018') : h > .7 ? (Math.floor(arsNow() * 12) % 2 ? '#ffffff' : '#ff4a2a') : h > .4 ? '#ffd23a' : '#6fe08a'; X.fillRect(x + 1, y + 1, (w - 2) * h, 5); if (A.dead > 0) { X.font = '18px VT323, ui-monospace, monospace'; X.textAlign = 'left'; X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(x, y + 8, 62, 17); X.fillStyle = '#ff8a6a'; X.fillText('TOO HOT', x + 5, y + 21) } }
  else if (k == 'mace' && A.mc && A.mc.n) { X.font = '22px VT323, ui-monospace, monospace'; X.textAlign = 'left'; X.fillStyle = '#ffdf8a'; X.fillText('×' + (1 + A.mc.n), x, y + 14) }
}
function arsOver() {
  let a = 0; for (const b of ARSBM) if (b.t < .1) a = Math.max(a, .24 * (1 - b.t / .1)); if (a > 0) { X.fillStyle = 'rgba(235,248,255,' + a.toFixed(3) + ')'; X.fillRect(0, 0, W, H) }
  let bl = 0; for (const p of PL) if (p.ars && p.ars.ao > 0) bl = Math.max(bl, (p === P ? 1 : .5) * (.05 + .06 * Math.random())); if (bl > 0) { const o = X.globalCompositeOperation; X.globalCompositeOperation = 'lighter'; X.fillStyle = 'rgba(60,130,255,' + bl.toFixed(3) + ')'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = o }
}
{ const h0 = hud; hud = function () { if (mode == 'play' && P) try { arsOver() } catch (e) { arsErr('over', e) } return h0.apply(this, arguments) } }
