//# editor/pixel/pe-color.js — The shared pixel editor's colours: exact colours with opacity, HEX / RGB / hue-saturation-brightness, the palette of colours already in an asset, recent colours, favourites kept on the device
// ---------- pixel editor: colours ----------
// A colour is [r, g, b, a], each 0-255, exactly as stored in the picture. PEC is the colour state the editors share.
const PEC = { c: [118, 70, 43, 255], prev: [239, 172, 115, 255], hsv: [22, .64, .46], recent: [], fav: null, adj: 0 };
const peH2 = n => (n < 16 ? '0' : '') + n.toString(16).toUpperCase();
function peHex(c) { return '#' + peH2(c[0]) + peH2(c[1]) + peH2(c[2]) + (c[3] != null && c[3] < 255 ? peH2(c[3]) : '') }
// '#RGB', '#RRGGBB', '#RRGGBBAA' (the # is optional) or 'r, g, b' / 'r, g, b, a' → colour, else null
function peParse(s) {
  s = String(s || '').trim(); let m = /^#?([0-9a-f]{3})$/i.exec(s); if (m) return [...m[1]].map(h => parseInt(h + h, 16)).concat(255);
  m = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(s); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(m[2] ? parseInt(m[2], 16) : 255);
  m = /^(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})(?:\s*[, ]\s*(\d{1,3}))?$/.exec(s); if (m) { const v = [+m[1], +m[2], +m[3], m[4] == null ? 255 : +m[4]]; return v.every(n => n >= 0 && n <= 255) ? v : null }
  return null;
}
function peRGB2HSV(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360 } return [h, mx ? d / mx : 0, mx] }
function peHSV2RGB(h, s, v) { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return q.map(n => Math.round((n + m) * 255)) }
// choose a colour. An exact colour (picked off the picture, typed, or clicked in a palette) is kept byte for byte;
// keepHSV is set when the colour came from the wheel or sliders, so the hue doesn't jump when saturation reaches zero.
function peSetColor(c, keepHSV, adj) {
  const n = [c[0] | 0, c[1] | 0, c[2] | 0, c[3] == null ? 255 : c[3] | 0], o = PEC.c, same = n[0] == o[0] && n[1] == o[1] && n[2] == o[2] && n[3] == o[3]; adj = adj || keepHSV ? 1 : 0;
  // "the colour before" is the last colour that was chosen outright or drawn with, not every step of dragging a slider
  if (!same) { if (!adj || !PEC.adj) PEC.prev = o; PEC.adj = adj } PEC.c = n;
  if (!keepHSV) { const h = peRGB2HSV(n[0], n[1], n[2]); if (!h[1]) h[0] = PEC.hsv[0]; if (!h[2]) { h[0] = PEC.hsv[0]; h[1] = PEC.hsv[1] } PEC.hsv = h }
}
function peSetHSV(h, s, v) { PEC.hsv = [Math.max(0, Math.min(359.999, h)), Math.max(0, Math.min(1, s)), Math.max(0, Math.min(1, v))]; const r = peHSV2RGB(...PEC.hsv); peSetColor([r[0], r[1], r[2], PEC.c[3]], 1) }
function peSwapColor() { const c = PEC.c; PEC.c = PEC.prev; PEC.prev = c; const h = peRGB2HSV(PEC.c[0], PEC.c[1], PEC.c[2]); if (h[1]) PEC.hsv = h; else PEC.hsv = [PEC.hsv[0], 0, h[2]] }
// a colour that was just drawn with goes to the front of the recent colours
function peUsed(c) { PEC.adj = 0; const k = peHex(c); PEC.recent = [c.slice(0, 4)].concat(PEC.recent.filter(q => peHex(q) != k)).slice(0, 14) }
// favourites live on the device, outside the game save
function peFavs() { if (PEC.fav) return PEC.fav; PEC.fav = []; try { const j = JSON.parse(localStorage.getItem('zd_pefav') || '[]'); if (Array.isArray(j)) PEC.fav = j.map(peParse).filter(Boolean).slice(0, 48) } catch (e) {} return PEC.fav }
function peFavSave() { try { localStorage.setItem('zd_pefav', JSON.stringify(peFavs().map(peHex))) } catch (e) {} }
function peFavAdd(c) { const k = peHex(c), F = peFavs(); if (F.some(q => peHex(q) == k)) return false; F.push(c.slice(0, 4)); if (F.length > 48) F.shift(); peFavSave(); return true }
function peFavDel(c) { const k = peHex(c); PEC.fav = peFavs().filter(q => peHex(q) != k); peFavSave() }
// every colour in the frames given: [[r, g, b, a, pixels]], similar colours side by side (greys first, then by hue; dark to light)
function pePalette(frames) {
  const M = new Map(); for (const b of frames) { const d = b.d; for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const k = d[i] * 16777216 + d[i + 1] * 65536 + d[i + 2] * 256 + d[i + 3]; M.set(k, (M.get(k) || 0) + 1) } }
  const L = [...M].map(([k, n]) => [Math.floor(k / 16777216), Math.floor(k / 65536) % 256, Math.floor(k / 256) % 256, k % 256, n]);
  return pePalSort(L);
}
function pePalSort(L) {
  const key = c => { const h = peRGB2HSV(c[0], c[1], c[2]); return [h[1] < .12 ? -1 : Math.floor(((h[0] + 15) % 360) / 30), h[2] * (0.6 + .4 * (1 - h[1]))] };
  return L.map(c => [c, key(c)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(q => q[0]);
}
// text colour that reads on top of c
const peInk = c => (c[0] * .3 + c[1] * .59 + c[2] * .11) * (c[3] / 255) + 40 * (1 - c[3] / 255) > 140 ? '#0A0E0C' : '#ECF3E6';
const peCss = c => `rgba(${c[0]},${c[1]},${c[2]},${(c[3] == null ? 255 : c[3]) / 255})`;
