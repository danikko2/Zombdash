#!/usr/bin/env node
// A map file drawn as a plan, small and whole: ground, streets, rails, buildings by what they are, walls and openings, furniture, vehicles, where zombies come in, a
// scale, and names. For judging a layout before anything is built on it, and for a look at any map without starting the game (plain Node, about a second).
//   node tools/map-plan.js src/maps/urban.json out.png [--scale .4] [--bare]        --bare: only streets and buildings
//   const { planPicture } = require('./map-plan');  planPicture(map, {out, scale, labels: [[x, y, 'NAME', 2]], tint: roof => '#rrggbb'})
'use strict';
const fs = require('fs'), path = require('path'), PNG = require('./lib/png');
const FONT = { A: 11245, B: 27566, C: 14627, D: 27502, E: 31143, F: 31140, G: 14699, H: 23533, I: 29847, J: 4714, K: 23469, L: 18727, M: 24557, N: 27501, O: 11114, P: 27556, Q: 11123, R: 27565, S: 14478, T: 29842, U: 23407, V: 23402, W: 23549, X: 23213, Y: 23186, Z: 29351, 0: 31599, 1: 11415, 2: 25255, 3: 25230, 4: 23497, 5: 31118, 6: 14831, 7: 29330, 8: 31727, 9: 31694, '&': 11099, '.': 2, '-': 448, "'": 9216, '/': 5268, ' ': 0 };
const rgb = c => { const n = parseInt(String(c || '#888888').slice(1, 7), 16) || 0; return [n >> 16, n >> 8 & 255, n & 255]; };
// the same smooth curve the game draws through a path's points (cmSmooth, world/kit-core.js)
function smooth(P, closed) {
  const n = P.length; if (n < 3) return P.map(p => p.slice()); const o = [], L = closed ? n : n - 1, at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < L; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), s = Math.max(2, Math.min(16, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 14)));
    for (let k = 0; k < s; k++) { const t = k / s, u = t * t, v = u * t, f = j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * v); o.push([f(0), f(1)]); }
  }
  if (!closed) o.push(P[n - 1].slice()); return o;
}
class Sheet {
  constructor(w, h, k, bg) { this.k = k; this.w = Math.round(w * k); this.h = Math.round(h * k); this.d = new Uint8ClampedArray(this.w * this.h * 4); this.rect(0, 0, w, h, bg); }
  px(x, y, c, a = 1) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 4, D = this.d; for (let i = 0; i < 3; i++)D[o + i] = D[o + i] * (1 - a) + c[i] * a; D[o + 3] = 255; }
  rect(x, y, w, h, col, a = 1) { const c = rgb(col), k = this.k, x0 = Math.round(x * k), y0 = Math.round(y * k), x1 = Math.max(x0 + 1, Math.round((x + w) * k)), y1 = Math.max(y0 + 1, Math.round((y + h) * k)); for (let j = y0; j < y1; j++)for (let i = x0; i < x1; i++)this.px(i, j, c, a); }
  poly(P, col, a = 1) {
    const c = rgb(col), k = this.k, Q = P.map(p => [p[0] * k, p[1] * k]), y0 = Math.max(0, Math.floor(Math.min(...Q.map(p => p[1])))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(...Q.map(p => p[1]))));
    for (let y = y0; y <= y1; y++) { const X = [], m = y + .5; for (let i = 0; i < Q.length; i++) { const a_ = Q[i], b = Q[(i + 1) % Q.length]; if ((a_[1] > m) !== (b[1] > m)) X.push(a_[0] + (m - a_[1]) / (b[1] - a_[1]) * (b[0] - a_[0])); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2)for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++)this.px(x, y, c, a); }
  }
  disc(x, y, r, col, a) { const P = []; for (let i = 0; i < 14; i++)P.push([x + Math.cos(i / 14 * 6.2832) * r, y + Math.sin(i / 14 * 6.2832) * r]); this.poly(P, col, a); }
  // a line as one solid mask, so a see-through one has no darker joints
  line(P, w, col, a = 1, dash) {
    const T = new Sheet(this.w / this.k, this.h / this.k, this.k, '#000000'), c = rgb(col); let run = 0; const all = P.reduce((s, p, i) => i ? s + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < .01) continue; const on = !dash || Math.floor(run / dash) % 2 === 0; run += l; if (!on) continue; const n = [-dy / l * w / 2, dx / l * w / 2]; T.poly([[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]], '#ffffff'); if (w * this.k > 3 && !dash && run < all - w / 2 - 2) T.disc(q[0], q[1], w / 2, '#ffffff'); }
    for (let i = 0; i < this.w * this.h; i++)if (T.d[i * 4]) this.px(i % this.w, Math.floor(i / this.w), c, a);
  }
  text(x, y, s, z, col) { const c = rgb(col), t = String(s).toUpperCase(), w = (t.length * 4 - 1) * z, x0 = Math.round(x * this.k - w / 2), y0 = Math.round(y * this.k - 2.5 * z); for (const [ox, oy, C] of [[1, 1, [0, 0, 0]], [-1, 0, [0, 0, 0]], [0, -1, [0, 0, 0]], [0, 0, c]])for (let i = 0; i < t.length; i++) { const b = FONT[t[i]]; if (!b) continue; for (let j = 0; j < 15; j++)if (b >> (14 - j) & 1) for (let v = 0; v < z; v++)for (let u = 0; u < z; u++)this.px(x0 + (i * 4 + j % 3) * z + u + ox, y0 + (j / 3 | 0) * z + v + oy, C); } }
  save(f) { PNG.write(f, { w: this.w, h: this.h, d: this.d }); }
}
const GROUND = { grass_olive: '#7a7550', asphalt_worn: '#44474c', gravel: '#8a857a', dirt: '#8b6b45', concrete: '#a8a598', sidewalk: '#b8b4a8', cobble: '#5a574e' };
const PAVE = { asphalt: '#46494e', concrete: '#a8a598', slabs: '#b0aca0', gravel: '#8f897c', dirt: '#836545', sand: '#b8a878', grass: '#6f7448', turf: '#5a6a3a' };
const FL = { check: '#b9ad98', tile: '#b8b4a8', plank: '#8d6a48', carpet: '#7a5a58', concrete: '#8e8a82', charred: '#2e2622', marble: '#c8c4bc', metal: '#7a8088', plain: '#a09888', board: '#8a6444', terrazzo: '#b4aea2' };
const WALL = { door: '#ffd070', sdoor: '#ffd070', sdoor2: '#ffd070', rollup: '#ffb040', autodoor: '#ffd070', french: '#ffd070', winbroke: '#ffd070', window: '#8fd0f0', window_x: '#5a90b0', window_b: '#a87a48', glass: '#a8e0f8', bars: '#c8ccd4', garage: '#d8a878', dockshut: '#d8a878' };
const PATHC = { walk: '#a19c90', chain: '#d8dce4', woodfence: '#6a4a2a', sandbags: '#d0b87a', iron: '#1c1c22', wire: '#e0e0e0', hedge: '#3f6a34', stonewall: '#b0aa9c', brickwall: '#a85a44', median: '#c8c4ba', picket: '#f0f0e8', guardrail: '#c0c4cc' };
function planPicture(m, o = {}) {
  const T = m.tileSize || 32, W = m.width * T, H = m.height * T, S = new Sheet(W, H, o.scale || .4, GROUND[m.ground] || '#7a7550'), P = p => p.sharp ? p.points : smooth(p.points, false);
  if (m.terrain && m.terrain.rows) m.terrain.rows.forEach((r, j) => { let i = 0; while (i < r.length) { let e = i; while (e < r.length && r[e] === r[i]) e++; const c = GROUND[m.terrain.legend[r[i]]]; if (c) S.rect(i * T, j * T, (e - i) * T, T, c); i = e; } });
  const L = [];   // ground pieces in the game's order: order + a fixed place for the kind
  for (const p of m.paths || []) { const k = p.kind, c = closed(k); L.push([(p.order || 0) + (/patch|pave|slab|beach|forest|clearing/.test(k) ? -116 : k === 'road' || k === 'highway' ? -110 : k === 'rails' ? -106 : k === 'walk' ? -104 : -20), () => { const Q = c && !p.sharp && k !== 'slab' ? smooth(p.points, true) : c ? p.points : P(p); if (c) S.poly(Q, k === 'dirtpatch' ? '#80623f' : k === 'gravelpatch' ? '#8a857a' : k === 'asphaltpatch' ? '#474a4f' : k === 'slab' ? p.color || '#b0aca0' : k === 'oldpave' ? { setts: '#6a5a50', cinder: '#857f74' }[(p.options || {}).s] || '#46494e' : '#6f7448', k === 'dirtpatch' ? .75 : 1); else if (k === 'road') { S.line(Q, (p.width || 128) + 8, '#77766f'); S.line(Q, p.width || 128, '#3f4247'); S.line(Q, 5, '#c0a040', .55, 30); } else if (k === 'rails') { S.line(Q, p.width || 60, '#6e695f'); S.line(Q, 34, '#4a3626'); S.line(Q, 5, '#c8ccd4'); } else if (PATHC[k] && (!o.bare || k === 'walk')) S.line(Q, k === 'walk' ? p.width || 40 : 8, k === 'walk' && p.color || PATHC[k]); }]); }
  for (const a of m.areas || []) { const k = a.kind, v = a.options || {}; if (k === 'floor') continue; L.push([(a.order || 0) - 112, () => { if (k === 'paving') S.rect(a.x, a.y, a.w, a.h, PAVE[v.s || 'asphalt'] || '#777'); else if (k === 'skyline') { S.rect(a.x, a.y, a.w, a.h, '#4a3a4c'); S.rect(a.x, a.y + a.h - 26, a.w, 26, '#9a968c'); } else if (k === 'weeds') S.rect(a.x, a.y, a.w, a.h, '#6c7a34', .55); else if (k === 'drypool') { S.rect(a.x, a.y, a.w, a.h, '#c8c2b2'); S.rect(a.x + 10, a.y + 10, a.w - 20, a.h - 20, '#8fa4ac'); } else if (k === 'court') S.rect(a.x, a.y, a.w, a.h, '#6a6e72'); else if (k === 'sandlot' || k === 'sandbox') S.rect(a.x, a.y, a.w, a.h, '#b8a070'); else if (k === 'garden') S.rect(a.x, a.y, a.w, a.h, '#5a4128'); else if (k === 'porch' || k === 'steps') S.rect(a.x, a.y, a.w, a.h, '#9a8a70'); }]); }
  L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  for (const a of m.areas || []) if (a.kind === 'floor') S.rect(a.x, a.y, a.w, a.h, FL[(a.options || {}).pt || 'check'] || '#a09888');
  const R = (m.features || []).filter(f => f.kind === 'roof' && !(f.options && +f.options.open)); for (const f of R) { const c = o.tint && o.tint(f); if (c) S.rect(f.x, f.y, f.w, f.h, c, o.bare ? 1 : .5); }
  for (const w of m.walls || []) if (w.style !== 'hidden') S.rect(w.x, w.y, w.w, w.h, WALL[w.style] || (/fence|wire/.test(w.style) ? '#d8dce4' : '#1c1618'));
  if (!o.bare) { for (const p of m.props || []) if (!/^t?grass|weed/.test(p.kind)) S.disc(p.x, p.y - 6, /tree|oak|maple/.test(p.kind) ? 24 : 9, /tree|oak|maple/.test(p.kind) ? '#48702f' : '#e8e0c8', .9); }
  for (const v of m.vehicles || []) { const a = (v.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), l = /semi|bus/.test(v.kind) ? 110 : 46, w = 20; S.poly([[-l, -w], [l, -w], [l, w], [-l, w]].map(p => [v.x + p[0] * c - p[1] * s, v.y + p[0] * s + p[1] * c]), v.color || '#8a8f96'); }
  for (const q of m.paths || []) if (q.kind === 'viaduct') { S.line(P(q), q.width || 216, '#c4beb0', .62); S.line(P(q), (q.width || 216) - 30, '#4c4f55', .7); S.line(P(q), 8, '#d8cfa0', .8); }
  for (const s of (m.zombieSpawns || {}).points || []) S.disc(s.x, s.y, 14, '#ff3cff');
  if (m.playerStart) S.disc(m.playerStart.x, m.playerStart.y, 20, '#ffee30');
  for (const [x, y, t, z, c] of o.labels || []) S.text(x, y, t, z || 2, c || '#fff4d8');
  S.rect(W - 560, H - 50, 500, 10, '#ffffff'); S.text(W - 310, H - 78, '500 PX', 2, '#ffffff'); if (o.out) S.save(o.out); return S;
}
function closed(k) { return /patch$|^oldpave$|^slab$|^beach$|^clearing$|^forest$|^woods$|^pond$|^flowerbed$|^arena$/.test(k); }
module.exports = { planPicture, smooth, Sheet };
if (require.main === module) {
  const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d }, F = A.filter((a, i) => !a.startsWith('--') && A[i - 1] !== '--scale');
  if (F.length < 2) { console.log('node tools/map-plan.js map.json out.png [--scale .4] [--bare]'); process.exit(2); }
  const m = JSON.parse(fs.readFileSync(F[0], 'utf8')); planPicture(m, { out: path.resolve(F[1]), scale: +arg('scale', .4), bare: A.includes('--bare'), tint: () => '#a8765c' }); console.log('wrote ' + F[1]);
}
