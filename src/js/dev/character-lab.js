//# dev/character-lab.js — the Character Lab (test mode, GAME BALANCE → CHARACTER LAB): build a zombie look part by part, see it in all 8 directions and every animation at 1×, 2× or 4×, randomise, preview a horde from any mix, with warnings; zlCheck / zlCheckAll (also `node tools/chars.js check-parts`)
// ---------- checking a look (the Lab's warnings, the check-parts tool, the tests) ----------
// Draws every frame of every drawn direction (with room each side, ZLPAD) and reports: nothing drawn, a gap across the
// body (an empty row between head and feet, e.g. at the waist), pixels the cell cuts off in the game (outside the 32 px:
// a wide body swaying, a crawler reaching), colour names no ramp knows. Art that only touches the edge is fine.
const ZLRAMPOF = { hair: 'hair', topC: 'cloth', top2C: 'cloth2', botC: 'pants', belt: 'belt' };
function zlCheck(L) {
  const W = new Set(), cut = {}, P0 = ZLPAD; ZLPAD = 4;
  try { for (const dk of ZLD5) for (const kind in ZLFR) { const n = ZLFR[kind][1];
    for (let f = 0; f < n; f++) { const b = zlFrame(L, dk, kind, f, n), d = b.d, m = b.m || 0; let y0 = -1, y1 = -1, lost = 0; const row = new Uint8Array(b.h);
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (d[(y * b.w + x) * 4 + 3]) { if (x < m || x >= b.w - m) { lost++; continue } row[y] = 1; if (y0 < 0) y0 = y; y1 = y }
      if (y0 < 0) { W.add('nothing drawn: ' + dk + ' ' + kind); continue }
      for (let y = y0; y <= y1; y++) if (!row[y]) { W.add('a gap across the body: ' + dk + ' ' + kind + ' (row ' + y + ')'); break }
      if (lost) { const k = dk + ' ' + kind; cut[k] = Math.max(cut[k] || 0, lost) } } } } finally { ZLPAD = P0 }
  for (const k in cut) W.add('cut off by its cell: ' + k + ' (' + cut[k] + ' px)');
  for (const k in ZLRAMPOF) { const v = L[k], R = ZLRAMP[ZLRAMPOF[k]] || {}; if (v && !R[v] && v !== L.body && v !== L.out) W.add('no ' + ZLRAMPOF[k] + ' colour "' + v + '" (' + k + ')') }
  if (L.body && ZLP.body && !ZLP.body[L.body]) W.add('no body "' + L.body + '"');
  return [...W];
}
// the type an outfit is for: big outfits go to the type whose list has them (Splitters, Splitlings, else Brutes)
function zlOutType(id) { const o = ZLOUT[id]; if (!o || !o.big) return 0; for (const t in ZLTYPE) { const T = ZLTYPE[t]; if (T.big && ZLBIG[T.big] && ZLBIG[T.big][id]) return +t } return 2 }
// a look of outfit id with the given choices (missing choices: each list's first)
function zlLookOf(id, t, ch) {
  const o = ZLOUT[id], T = ZLTYPE[t] || ZLTYPE[0], c = ch || {}, f = a => Array.isArray(a) ? a[0] : a, pk = (k, a) => c[k] != null ? c[k] : f(a);
  return { t, out: id, skin: T.skin, sex: o.sex, body: o.body, sleeve: o.sleeve, head: pk('head', o.head), hair: pk('hair', o.hair), top: o.top, topC: pk('topC', o.topC), top2C: pk('top2C', o.top2C || ['white']),
    arms: c.arms || 'both', mouth: c.mouth || 'open', bot: o.bot, botC: pk('botC', o.botC), shoe: pk('shoe', o.shoe), belt: pk('belt', o.belt), wear: c.wear != null ? c.wear : 1, slg: o.slg,
    garb: o.garb ? Object.keys(o.garb).reduce((a, g) => (a[g] = c['g:' + g] != null ? c['g:' + g] : f(o.garb[g]), a), {}) : null };
}
// every outfit: its first look checked in full, and every colour choice it lists checked against the ramps
function zlCheckAll() {
  const R = {};
  for (const id in ZLOUT) { const o = ZLOUT[id], t = zlOutType(id), W = new Set(zlCheck(zlLookOf(id, t)));
    if (o.body && ZLP.body && ZLP.body[o.body]) for (const dk of ZLD5) if (!ZLP.body[o.body][dk]) W.add('body "' + o.body + '" has no ' + dk + ' picture');
    for (const k in ZLRAMPOF) { const a = o[k]; if (!Array.isArray(a)) continue; const Rm = ZLRAMP[ZLRAMPOF[k]] || {}; for (const v of a) if (!Rm[v] && v !== o.body && v !== id) W.add('no ' + ZLRAMPOF[k] + ' colour "' + v + '" (' + k + ')') }
    if (W.size) R[id] = [...W] }
  return R;
}

// ---------- the Lab page ----------
const CLAB = { t: 0, out: null, ch: {}, sc: 2, horde: 0, pool: 'suburb', seed: 1, t0: 0, run: 0 };
const clabTypes = () => Object.keys(ZLTYPE).map(Number);
const clabTN = t => (typeof trName == 'function' ? trName(t) : ZT[t] && ZT[t].n) || 'Type ' + t;
function clabOuts(t) { const T = ZLTYPE[t] || ZLTYPE[0]; if (T.fam == 'large') return Object.keys(ZLBIG[T.big] || ZLBIG.all); return Object.keys(ZLOUT).filter(k => !ZLOUT[k].big) }
function clabLook() { const L = zlLookOf(CLAB.out, CLAB.t, CLAB.ch); return L }
// the choices an outfit offers: [key, label, options]
function clabParts(id) { const o = ZLOUT[id], P = [], u = a => [...new Set(a)];   // each choice once (a list repeats one to weight the random pick)
  for (const [k, n] of [['hair', 'Hair'], ['topC', 'Top'], ['top2C', 'Top, second colour'], ['botC', 'Trousers / skirt'], ['shoe', 'Shoes'], ['belt', 'Belt'], ['head', 'Head']]) if (Array.isArray(o[k]) && u(o[k]).length > 1) P.push([k, n, u(o[k])]);
  if (o.garb) for (const g in o.garb) if (Array.isArray(o.garb[g]) && u(o.garb[g]).length > 1) P.push(['g:' + g, g[0].toUpperCase() + g.slice(1), u(o.garb[g])]);
  if (!o.big) P.push(['arms', 'Arms', ['both', 'L', 'R']]); return P }
function clabOpen() {
  if (!S.dev) return options(); if (CLAB.out == null || !clabOuts(CLAB.t).includes(CLAB.out)) { CLAB.out = clabOuts(CLAB.t)[0]; CLAB.ch = {} }
  UIS = 'clab'; mode = 'menu'; if (typeof balCss == 'function') balCss();
  const sel = (fn, cur, L) => `<select onchange="${fn}(this.value)">${L.map(([v, n]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const o = ZLOUT[CLAB.out], nm = v => v === o.body || v === CLAB.out ? 'As drawn' : String(v).replace(/_/g, ' ');
  const parts = clabParts(CLAB.out).map(([k, n, opts]) => `<label class=clrow><span>${n}</span>${sel("((v)=>clabSet('" + k + "',v))", CLAB.ch[k] != null ? CLAB.ch[k] : opts[0], opts.map(v => [v, nm(v)]))}</label>`).join('');
  const W = zlCheck(clabLook());
  show(nxPage('clab', 'CHARACTER LAB', { back: 'balOpen()', crumbs: [['Options', 'options()'], ['Game balance', 'balOpen()'], ['Character Lab · test mode']] },
    `<style>.clrow{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:3px 0;text-align:left}.clrow span{opacity:.8;font-size:13px}.clrow select{max-width:62%}#clcv{display:block;margin:8px auto;max-width:100%;height:auto;image-rendering:pixelated;background:#3c4a3a;border-radius:6px}.clw{text-align:left;font-size:12px;margin:4px 0;color:#f0c674}.clok{color:#8fd18f;font-size:12px}</style>
    <div class=seg>${clabTypes().map(t => `<button data-q=1 class="${CLAB.t == t && !CLAB.horde ? 'on' : ''}" onclick="clabType(${t})">${clabTN(t)}</button>`).join('')}<button data-q=1 class="${CLAB.horde ? 'on' : ''}" onclick="clabHorde()">Horde</button></div>
    ${CLAB.horde ? `<label class=clrow><span>Mix</span>${sel('clabPool', CLAB.pool, zlPresets().map(p => [p.id, p.n + (p.own ? ' (mine)' : '')]))}</label>`
      : `<label class=clrow><span>Outfit</span>${sel('clabOut', CLAB.out, clabOuts(CLAB.t).map(k => [k, ZLOUT[k].n]))}</label>${parts}`}
    <div class=row><button data-q=1 onclick="clabRandom()">RANDOMISE</button>${[1, 2, 4].map(s => `<button data-q=1 class="${CLAB.sc == s ? 'go' : ''}" onclick="clabScale(${s})">${s}×</button>`).join('')}${CLAB.horde ? '' : '<button data-q=1 onclick="clabCopy()">COPY LOOK</button>'}</div>
    <canvas id=clcv></canvas>
    ${CLAB.horde ? '<p class=note>Twelve zombies dealt from this mix, walking in a ring.</p>' : `<p class=note>Rows: standing, walk, attack. Columns: E, SE, S, SW, W, NW, N, NE (SW, W, NW are the drawn pictures mirrored).</p>${W.length ? W.slice(0, 8).map(w => `<p class=clw>⚠ ${w}</p>`).join('') + (W.length > 8 ? `<p class=clw>…and ${W.length - 8} more</p>` : '') : '<p class=clok>✓ No problems: every direction and frame drawn, no gaps, nothing cut off.</p>'}`}
    <p class=note id=clmsg></p>`));
  clabRun();
}
function clabType(t) { CLAB.t = t; CLAB.horde = 0; CLAB.out = clabOuts(t)[0]; CLAB.ch = {}; clabOpen() }
function clabOut(id) { CLAB.out = id; CLAB.ch = {}; clabOpen() }
function clabSet(k, v) { CLAB.ch[k] = v; clabOpen() }
function clabScale(s) { CLAB.sc = s; clabOpen() }
function clabHorde() { CLAB.horde = CLAB.horde ? 0 : 1; clabOpen() }
function clabPool(id) { CLAB.pool = id; CLAB.L = null; clabOpen() }
function clabRandom() {
  if (CLAB.horde) { CLAB.seed = (CLAB.seed * 1103515245 + 12345) >>> 0 || 1; CLAB.L = null; return clabOpen() }
  const r = Math.random, L = clabOuts(CLAB.t); CLAB.out = L[Math.floor(r() * L.length)]; CLAB.ch = {};
  for (const [k, , opts] of clabParts(CLAB.out)) CLAB.ch[k] = opts[Math.floor(r() * opts.length)]; clabOpen();
}
function clabCopy() { const t = JSON.stringify(clabLook()); try { navigator.clipboard.writeText(t) } catch (e) {} const m = document.getElementById('clmsg'); if (m) m.textContent = 'Copied: ' + t.slice(0, 120) + '…' }
// the drawing loop: runs while the Lab is open
function clabDraw(g, now) {
  const s = CLAB.sc, t = (now - CLAB.t0) / 1000;
  if (CLAB.horde) { const w = 240 * s, h = 120 * s; if (g.canvas.width != w) { g.canvas.width = w; g.canvas.height = h }
    if (!CLAB.L || CLAB.L.k !== CLAB.pool + CLAB.seed) CLAB.L = { k: CLAB.pool + CLAB.seed, L: zlPvLooks(zlResolve({ preset: CLAB.pool }, 'suburb'), 12, CLAB.seed) };
    g.clearRect(0, 0, w, h); zlPvHorde(g, CLAB.L.L, w, h, t, s); return }
  const cw = (ZLCW + 6) * s, ch = (ZLCH + 6) * s, w = cw * 8, h = ch * 3; if (g.canvas.width != w) { g.canvas.width = w; g.canvas.height = h }
  g.clearRect(0, 0, w, h); const L = clabLook();
  ['idle', 'walk', 'atk'].forEach((kind, r) => { const f = kind == 'walk' ? Math.floor(t * 8) : kind == 'atk' ? Math.floor(t * 7) : Math.floor(t * 1.6);
    for (let d = 0; d < 8; d++) zlPvDraw(g, L, d, kind, f, d * cw + cw / 2 - (ZLCW / 2 - ZLAX) * s, r * ch + (ZLAY + 3) * s, s) });
}
function clabRun() {
  if (CLAB.run) return; CLAB.run = 1; CLAB.t0 = CLAB.t0 || performance.now();
  const step = now => { const c = typeof document != 'undefined' && document.getElementById('clcv'); if (UIS != 'clab' || !c) { CLAB.run = 0; return }
    try { clabDraw(c.getContext('2d'), now || performance.now()) } catch (e) { CLAB.run = 0; return } requestAnimationFrame(step) };
  requestAnimationFrame(step);
}
// GAME BALANCE: a CHARACTER LAB button next to the Test Room's
{ const bo1 = balOpen; balOpen = function () { const r = bo1.apply(this, arguments);
  try { if (!S.dev) return r; const d = ui.querySelector('#trbtn'); if (d && !d.querySelector('#clbtn')) { const b = document.createElement('button'); b.id = 'clbtn'; b.setAttribute('data-q', '1'); b.textContent = 'CHARACTER LAB'; b.onclick = () => clabOpen(); b.title = 'Zombie looks in every direction and animation, part by part'; d.insertBefore(b, d.children[1] || null) } } catch (e) {} return r } }
