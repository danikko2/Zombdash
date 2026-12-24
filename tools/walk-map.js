#!/usr/bin/env node
// Walks a map the way the game does (its real collision, headless Chrome) and lists where people get cut off, stuck or cornered.
//   node tools/walk-map.js [--map 1,14,15,3] [--html other.html]
//     shut off   floor a player could stand on but can't get to from the start (over --min px², default 2500)
//     no path    places a player reaches that the zombies' path grid does not (they would walk into a wall there)
//     dead ends  pockets with one way in: what a crowd of radius --block px (default 40, 70, 110 and 150) standing in the mouth would cut off. depth
//                = the walk from the mouth to its far end. Streets and yards --deep px deep (default 380) or more and --big px² (default 24000); rooms are marked
//   --tour 1                   a player walks the shortest way past every part of the map (the game's own steps and push), drawing as it
//                              goes: lists where they stopped getting on, and any error on the way
//   --zombies 60 [--secs 90]   lets that many zombies (walkers, runners, brutes, big ones) walk to the player from all over, three times,
//                              and lists the ones that stood still somewhere on the way
//   --safe 20                  the player walks into every "no path" place and stands there that many seconds with twelve zombies about:
//                              lists the ones where nobody ever gets to them (a spot to sit out the waves in)
//   --png out                  draws each map with what was found: out-<map>.png
// Compare two builds with --html (an older index.html). Needs Playwright with Chromium. Free tools only.
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..');
let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.error('needs playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2) }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d };
const HTML = arg('html', path.join(ROOT, 'index.html')), MAPS = arg('map', '1,14,15,3').split(',').map(Number), MIN = +arg('min', 2500), DEEP = +arg('deep', 380), BLOCK = arg('block', '40,70,110,150').split(',').map(Number), NZ = +arg('zombies', 0), SECS = +arg('secs', 90), TOUR = +arg('tour', 0), PNG = arg('png', ''), SAFES = +arg('safe', 0);
const SCAN = ([MIN, DEEP, BLOCK, PNG, BIG]) => {
  const R = 9, G = 8, w = Math.ceil(WW / G), h = Math.ceil(WH / G), N = w * h, ok = new Uint8Array(N), V = HS.PV, inn = (x, y) => V && V.R && V.R.some(r => !r.op && r.F.in(x, y));
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const x = i * G + 4, y = j * G + 4; if (x < 9 || y < 9 || x > WW - 9 || y > WH - 9) continue; let f = 1; for (const q of wlAt(x, y)) { const nx = Math.max(q[0], Math.min(x, q[0] + q[2])), ny = Math.max(q[1], Math.min(y, q[1] + q[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < (R - 1.5) ** 2) { f = 0; break } } ok[j * w + i] = f }
  const D4 = [1, -1, w, -w], flood = (s, seen, tag, bad) => { const q = [s]; seen[s] = tag; for (let a = 0; a < q.length; a++) for (const d of D4) { const k = q[a] + d; if (ok[k] && !seen[k] && !(bad && bad[k])) { seen[k] = tag; q.push(k) } } return q };
  const si = Math.floor(P.x / G), sj = Math.floor(P.y / G); let s = -1; for (let r = 0; r < 12 && s < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const k = (sj + b) * w + si + a; if (ok[k]) s = k }
  const main = new Uint16Array(N), M = flood(s, main, 1); const box = q => { let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const k of q) { const i = k % w, j = (k - i) / w; x0 = Math.min(x0, i); y0 = Math.min(y0, j); x1 = Math.max(x1, i); y1 = Math.max(y1, j) } return [x0 * G, y0 * G, (x1 + 1) * G, (y1 + 1) * G] };
  const off = []; { const sn = main.slice(); let t = 2; for (let k = 0; k < N; k++) if (ok[k] && !sn[k]) { const q = flood(k, sn, t++); if (q.length * G * G >= MIN) off.push({ a: q.length * G * G, b: box(q), in: inn((q[0] % w) * G, Math.floor(q[0] / w) * G), at: [(q[q.length >> 1] % w) * G + 4, Math.floor(q[q.length >> 1] / w) * G + 4] }) } }
  bfs(fd, P.x, P.y); const np = []; { const c = new Map(); for (const k of M) { const x = (k % w) * G + 4, y = Math.floor(k / w) * G + 4, i = Math.floor(x / gs), j = Math.floor(y / gs); let near = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (fd[(j + b) * gw + i + a] >= 0) near = 1; if (!near) { const K = Math.floor(x / 64) + ',' + Math.floor(y / 64); c.set(K, (c.get(K) || 0) + 1) } } for (const [K, n] of c) if (n > 6) np.push(K.split(',').map(v => +v * 64 + 32)) }
  // one-way pockets: a round crowd at each point of a 32 px grid, what is left apart from the biggest part
  const pk = []; for (const B of BLOCK) { const r = B / G, st = Math.max(3, Math.round(r / 2)); for (let cj = 1; cj < h; cj += st) for (let ci = 1; ci < w; ci += st) { const c = cj * w + ci; if (!main[c]) continue; const bad = new Uint8Array(N), ring = []; const rr = Math.ceil(r); for (let b = -rr; b <= rr; b++) for (let a = -rr; a <= rr; a++) { const i = ci + a, j = cj + b; if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1) continue; const d = a * a + b * b; if (d <= r * r) bad[j * w + i] = 1 }
    // only the parts that touch the crowd's edge can be cut off; the biggest one is the rest of the map
    const sn = new Uint8Array(N); let parts = [], t = 1; const r2 = rr + 1; for (let b = -r2; b <= r2; b++) for (let a = -r2; a <= r2; a++) { const i = ci + a, j = cj + b; if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1) continue; const k = j * w + i; if (!main[k] || bad[k] || sn[k]) continue; if (t > 250) break; const q = flood(k, sn, t++, bad); parts.push(q); if (q.length > M.length * .6) { } }
    if (parts.length < 2) continue; parts.sort((p, q) => q.length - p.length); for (const q of parts.slice(1)) { if (q.length * G * G < BIG) continue; pk.push({ q, B, m: [ci * G, cj * G] }) } } }
  // the deepest of the ones that are the same place
  const dist = p => { const S = new Uint8Array(N); for (const k of p.q) S[k] = 1; const [mx, my] = p.m, d = new Int32Array(N).fill(-1), q = []; let b = null, bd = 1e9; for (const k of p.q) { const e = Math.hypot((k % w) * G - mx, Math.floor(k / w) * G - my); if (e < p.B + 14) { d[k] = 0; q.push(k) } } let far = 0, fk = 0; for (let a = 0; a < q.length; a++) for (const e of D4) { const k = q[a] + e; if (S[k] && d[k] < 0) { d[k] = d[q[a]] + 1; if (d[k] > far) { far = d[k]; fk = k } q.push(k) } } p.d = far * G * .85 + p.B; p.far = [(fk % w) * G, Math.floor(fk / w) * G]; return p };
  const keep = []; for (const p of pk) { dist(p); if (p.d < DEEP) continue; let n = 0; for (let i = 0; i < p.q.length; i += 7) if (inn((p.q[i] % w) * G + 4, Math.floor(p.q[i] / w) * G + 4)) n++; p.in = n * 7 / p.q.length; p.set = new Set(p.q); keep.push(p) }
  keep.sort((a, b) => a.B - b.B || b.d - a.d); const out = []; for (const p of keep) { if (out.some(o => { let c = 0; const S = p.set.size < o.set.size ? [p.set, o.set] : [o.set, p.set]; for (const k of S[0]) if (S[1].has(k)) c++; return c > S[0].size * .5 })) continue; out.push(p) }
  let png = null; if (PNG) { const s = .5, c = document.createElement('canvas'); c.width = WW * s; c.height = WH * s; const g = c.getContext('2d'); g.drawImage(BG, 0, 0, c.width, c.height); g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < N; k++) if (!main[k]) g.fillRect((k % w) * G * s, Math.floor(k / w) * G * s, G * s, G * s);
    const C = ['255,80,60', '255,180,40', '80,200,255', '200,90,255', '90,255,120']; out.forEach((p, i) => { g.fillStyle = `rgba(${p.in > .6 ? '150,150,150' : C[i % 5]},.42)`; for (const k of p.q) g.fillRect((k % w) * G * s, Math.floor(k / w) * G * s, G * s, G * s); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(p.m[0] * s, p.m[1] * s, p.B * s, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.strokeStyle = '#000'; g.lineWidth = 4; g.strokeText(i + 1, p.far[0] * s, p.far[1] * s); g.fillText(i + 1, p.far[0] * s, p.far[1] * s) });
    for (const o of off) { g.fillStyle = 'rgba(255,0,120,.5)'; g.fillRect(o.b[0] * s, o.b[1] * s, (o.b[2] - o.b[0]) * s, (o.b[3] - o.b[1]) * s) } png = c.toDataURL('image/png') }
  return { area: M.length * G * G, off: off.sort((a, b) => b.a - a.a), np, dead: out.map(p => ({ B: p.B, d: Math.round(p.d), a: p.q.length * G * G, m: p.m, far: p.far, b: box(p.q), in: +p.in.toFixed(2) })), png };
};
// a player past every reachable 160 px square, nearest first
const WALK = async () => {
  const G = 8, w = Math.ceil(WW / G), h = Math.ceil(WH / G), N = w * h, ok = new Uint8Array(N), err = [], old = window.onerror; window.onerror = m => { err.push(String(m)) };
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const x = i * G + 4, y = j * G + 4; if (x < 10 || y < 10 || x > WW - 10 || y > WH - 10) continue; let f = 1; for (const q of wlAt(x, y)) { const nx = Math.max(q[0], Math.min(x, q[0] + q[2])), ny = Math.max(q[1], Math.min(y, q[1] + q[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < 81) { f = 0; break } } ok[j * w + i] = f }
  const at = (x, y) => { let b = -1, bd = 1e9; const ci = Math.floor(x / G), cj = Math.floor(y / G); for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const k = (cj + c) * w + ci + a, d = Math.hypot((ci + a) * G + 4 - x, (cj + c) * G + 4 - y); if (ok[k] && d < bd) { bd = d; b = k } } return b };
  const left = new Set(); { const s = new Uint8Array(N), q = [at(P.x, P.y)]; s[q[0]] = 1; for (let a = 0; a < q.length; a++) { const k = q[a], i = k % w, j = (k - i) / w; left.add(Math.floor(i / 20) + ',' + Math.floor(j / 20)); for (const d of [1, -1, w, -w]) if (ok[k + d] && !s[k + d]) { s[k + d] = 1; q.push(k + d) } } }
  const all = left.size, stuck = []; let steps = 0, fr = 0; zs.length = 0;
  while (left.size && steps < 4e5) { const s0 = at(P.x, P.y), pv = new Int32Array(N).fill(-1), q = [s0]; pv[s0] = s0; let goal = -1; for (let a = 0; a < q.length && goal < 0; a++) { const k = q[a], i = k % w, j = (k - i) / w; if (left.has(Math.floor(i / 20) + ',' + Math.floor(j / 20))) { goal = k; break } for (const d of [1, -1, w, -w]) if (ok[k + d] && pv[k + d] < 0) { pv[k + d] = k; q.push(k + d) } }
    if (goal < 0) break; const path = []; for (let k = goal; k != s0; k = pv[k]) path.unshift(k); left.delete(Math.floor(goal % w / 20) + ',' + Math.floor(Math.floor(goal / w) / 20));
    for (const k of path) { const tx = (k % w) * G + 4, ty = Math.floor(k / w) * G + 4; let n = 0; while (Math.hypot(tx - P.x, ty - P.y) > 3 && n++ < 40) { const a = Math.atan2(ty - P.y, tx - P.x), v = Math.min(115 / 60, Math.hypot(tx - P.x, ty - P.y)); P.a = a; P.x += Math.cos(a) * v; P.y += Math.sin(a) * v; push(P, 9); steps++; if (steps % 12 == 0) { drawW(); if (++fr % 20 == 0) await new Promise(r => setTimeout(r, 0)) } }
      const i = Math.floor(P.x / G / 20) + ',' + Math.floor(P.y / G / 20); left.delete(i); if (n >= 40) { stuck.push([Math.round(P.x), Math.round(P.y), tx, ty]); P.x = tx; P.y = ty; break } } }
  window.onerror = old; return { all, left: [...left].slice(0, 10), steps, stuck, err: err.slice(0, 5) };
};
// the player in each place the zombies' path grid does not reach (walking in from the last square on it): does anyone get to them?
const SAFE = ([SECS]) => {
  const R = 9, G = 8, w = Math.ceil(WW / G), h = Math.ceil(WH / G), N = w * h, ok = new Uint8Array(N), D4 = [1, -1, w, -w], cell = k => [(k % w) * G + 4, Math.floor(k / w) * G + 4], sq = (x, y) => Math.floor(y / gs) * gw + Math.floor(x / gs);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const x = i * G + 4, y = j * G + 4; if (x < 9 || y < 9 || x > WW - 9 || y > WH - 9) continue; let f = 1; for (const q of wlAt(x, y)) { const nx = Math.max(q[0], Math.min(x, q[0] + q[2])), ny = Math.max(q[1], Math.min(y, q[1] + q[3])); if ((x - nx) ** 2 + (y - ny) ** 2 < (R - 1.5) ** 2) { f = 0; break } } ok[j * w + i] = f }
  let s = -1; for (let r = 0; r < 12 && s < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const k = (Math.floor(P.y / G) + b) * w + Math.floor(P.x / G) + a; if (ok[k]) s = k }
  const seen = new Uint8Array(N), M = [s]; seen[s] = 1; for (let a = 0; a < M.length; a++) for (const d of D4) { const k = M[a] + d; if (ok[k] && !seen[k]) { seen[k] = 1; M.push(k) } }
  bfs(fd, P.x, P.y); const open = fd.slice(), c = new Map(), res = []; for (const k of M) { const [x, y] = cell(k), q = sq(x, y); let near = 0; for (const a of [-1, 0, 1]) for (const b of [-gw, 0, gw]) if (open[q + a + b] >= 0) near = 1; if (!near) { const K = Math.floor(x / 64) + ',' + Math.floor(y / 64); if (!c.has(K)) c.set(K, []); c.get(K).push(k) } }
  for (const L of c.values()) { if (L.length <= 6) continue; const k0 = L[L.length >> 1], [px, py] = cell(k0), from = []; for (let k = 0; k < bl.length; k++) if (!bl[k] && open[k] >= 0) { const d = Math.hypot((k % gw) * gs + 8 - px, Math.floor(k / gw) * gs + 8 - py); if (d > 130 && d < 420) from.push(k) }
    const pv = new Map([[k0, -1]]), q = [k0]; let e = -1; for (let a = 0; a < q.length && e < 0; a++) { const g = sq(...cell(q[a])); if (!bl[g] && open[g] >= 0) { e = q[a]; break } for (const d of D4) { const k = q[a] + d; if (ok[k] && !pv.has(k)) { pv.set(k, q[a]); q.push(k) } } }
    if (typeof pfAt == 'function') { P.pfo = null; for (let k = e; k >= 0; k = pv.get(k)) { [P.x, P.y] = cell(k); pfAt(P) } } P.x = px; P.y = py; const o = typeof pfAt == 'function' ? pfAt(P) : P; bfs(fd, o.x, o.y);
    mode = 'play'; BRK = null; zs = []; const mine = [0, 0, 1, 1, 2, 0, 0, 2, 1, 0, 20, 0].map((t, i) => { const k = from[Math.floor((i + .5) / 12 * from.length)], z = mk(t, (k % gw) * gs + 8, Math.floor(k / gw) * gs + 8); z.ri = 0; z.rT = 0; z.hp = z.mh = 1e9; return z }); zs.push(...mine); let t1 = 0;
    for (let f = 0; f < SECS * 60 && !t1; f++) { for (const p of PL) { p.hp = p.mx || 100; p.dead = 0; p.inv = 0 } upd(1 / 60); if (P.hp < (P.mx || 100) - .01) t1 = f / 60; P.x = px; P.y = py; if (zs.length > mine.length) zs = zs.filter(z => mine.includes(z)); mode = 'play'; BRK = null; ep.length = 0 }
    res.push({ at: [px, py], t1 }) }
  return res;
};
// zombies from all over to one player
const HORDE = ([NZ, SECS, seed]) => {
  let r = seed; const rnd_ = () => (r = (r * 16807) % 2147483647) / 2147483647; bfs(fd, P.x, P.y); const cells = []; for (let k = 0; k < bl.length; k++) if (!bl[k] && fd[k] > 12 && fd[k] < 150) cells.push(k);
  const at = cells[Math.floor(rnd_() * cells.length)]; P.x = (at % gw) * gs + 8; P.y = Math.floor(at / gw) * gs + 8; bfs(fd, P.x, P.y); const T_ = [0, 0, 0, 1, 1, 2, 4, 20], from = []; for (let k = 0; k < bl.length; k++) if (!bl[k] && fd[k] > 15 && fd[k] < 190) from.push(k);
  mode = 'play'; BRK = null; zs = []; const mine = []; for (let i = 0; i < NZ; i++) { const k = from[Math.floor(rnd_() * from.length)], z = mk(T_[i % T_.length], (k % gw) * gs + 8, Math.floor(k / gw) * gs + 8); z.ri = 0; z.rT = 0; z.hp = z.mh = 1e9; z._s = [z.x, z.y]; z._L = []; zs.push(z); mine.push(z) }
  for (let s = 0; s < SECS; s++) { for (let i = 0; i < 60; i++) { for (const p of PL) { p.hp = p.mx || 100; p.dead = 0 } const x = P.x, y = P.y; upd(1 / 60); P.x = x; P.y = y; if (zs.length > mine.length) zs = zs.filter(z => mine.includes(z)); mode = 'play'; BRK = null; ep.length = 0 } for (const z of mine) z._L.push([z.x, z.y]) }
  const bad = [], got = mine.filter(z => Math.hypot(z.x - P.x, z.y - P.y) < 110).length; for (const z of mine) { const L = z._L; let w0 = 0, wm = 0, wp = null; for (let i = 6; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 6][0], L[i][1] - L[i - 6][1]), p = Math.hypot(L[i][0] - P.x, L[i][1] - P.y); if (d < 26 && p > 130) { w0++; if (w0 > wm) { wm = w0; wp = L[i] } } else w0 = 0 } if (wm > 5) bad.push({ t: z.t, s: wm + 6, at: wp.map(Math.round), end: Math.round(Math.hypot(z.x - P.x, z.y - P.y)) }) }
  return { p: [Math.round(P.x), Math.round(P.y)], got, bad };
};
(async () => {
  const br = await chromium.launch();
  try {
    for (const mid of MAPS) {
      const pg = await br.newPage({ viewport: { width: 1280, height: 800 } }); pg.on('pageerror', e => console.log('  page error: ' + e.message));
      await pg.goto('file://' + path.resolve(HTML)); await pg.waitForFunction(() => typeof start == 'function' && typeof pvCache == 'function');
      await pg.evaluate(mid => { S.tut = 1; S.ac.name = S.ac.name || 'Tester'; try { endIntro() } catch (e) {} setGM('f'); mapId = mid; S.mp = mid; const mo = mapOK; mapOK = () => true; try { window.start() } finally { mapOK = mo } }, mid);
      await pg.waitForTimeout(1500); await pg.evaluate(async () => { window.LB0 = loopBody; loopBody = function () {}; await new Promise(r => setTimeout(r, 80)) });
      if (TOUR) { const t = await pg.evaluate(WALK); console.log(`map ${mid}: walked ${Math.round(t.steps / 60)} s past ${t.all} squares${t.left.length ? ', not reached: ' + t.left.join(' ') : ''}, held up ${t.stuck.length} times${t.err.length ? ', errors: ' + t.err.join(' | ') : ', no errors'}`); for (const q of t.stuck.slice(0, 20)) console.log(`  held up at ${q[0]},${q[1]} on the way to ${q[2]},${q[3]}`) }
      if (NZ) for (const sd of (arg("seeds", "11,222,3333").split(",").map(Number))) { const q = await pg.evaluate(HORDE, [NZ, SECS, sd]); console.log(`map ${mid}: ${q.got} of ${NZ} zombies at the player (${q.p}) after ${SECS} s, ${q.bad.length} stood still on the way`); for (const b of q.bad.slice(0, 14)) console.log(`  type ${b.t}: ${b.s} s near ${b.at}${b.end < 130 ? ' (got there later)' : ', ends ' + b.end + ' px away'}`) }
      if (SAFES) { const r = await pg.evaluate(SAFE, [SAFES]), b = r.filter(q => !q.t1); console.log(`map ${mid}: ${r.length} places off the zombies' path grid, ${b.length} where nobody gets to the player in ${SAFES} s${b.length ? ': ' + b.map(q => q.at.join(',')).join('  ') : ''}`) }
      if (TOUR || NZ || SAFES) { await pg.close(); continue }
      const r = await pg.evaluate(SCAN, [MIN, DEEP, BLOCK, PNG, +arg('big', 24000)]);
      console.log(`map ${mid}: ${Math.round(r.area / 1000)}k px² of floor reached`);
      for (const o of r.off) console.log(`  shut off   ${Math.round(o.a / 100) / 10}k px² ${o.in ? 'indoors' : 'outdoors'} ${o.b.join(',')} (e.g. ${o.at})`);
      if (r.np.length) console.log('  no path    ' + r.np.length + ' spots, near ' + r.np.slice(0, 20).map(p => p.join(',')).join('  '));
      r.dead.forEach((p, i) => console.log(`  dead end ${i + 1}  ${p.in > .6 ? 'indoors' : p.in > .15 ? 'partly indoors' : 'outdoors'}, ${p.d} px deep, ${Math.round(p.a / 1000)}k px², one way in by ${p.m} (${2 * p.B} px wide or less), far end ${p.far}, box ${p.b}`));
      if (PNG) fs.writeFileSync(`${PNG}-${mid}.png`, Buffer.from(r.png.split(',')[1], 'base64'));
      await pg.close();
    }
  } finally { await br.close() }
})();
