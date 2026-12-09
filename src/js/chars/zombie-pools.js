//# chars/zombie-pools.js — zombie look pools for maps and spawn zones: the pool spec (map file "zombieLooks", a zone's "looks"), ZAP1- share codes, presets (built-in ZLPOOL + the player's own), and which pool a new zombie is dealt from
// ---------- the pool spec ----------
// A spec is plain data, kept in the map file as "zombieLooks" and on a spawn zone as "looks" (docs/map-format.md):
//   { preset: 'suburb',                       the pool it starts from (ZLPOOL key; '' or unknown: the map's default)
//     groups: [ { n, w, out: { outfit: weight } } ],   optional: the groups as edited (weight 0 = off)
//     women: 0–1 | null,                      optional: share of women's outfits (null: as the outfits' weights give)
//     variety: 0–1,                           optional: how many of each outfit's colour choices are used (1 = all)
//     big: { outfit: weight } }               optional: the Brutes' outfits (Splitters and Splitlings keep their own)
// Unknown outfit ids are kept (a newer game may know them) and skipped when dealing, so old and new maps always load.
const ZLSPEC = { maxGroups: 8, maxName: 30, maxW: 100, maxOutW: 10 };
const zlNum = (v, a, b) => typeof v == 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : null;
const zlId = s => typeof s == 'string' && /^[a-z0-9_]{1,24}$/i.test(s);
// clean a spec read from a file, a code or the editor; returns { spec, warn: [] } (spec null if nothing usable)
function zlSpecClean(j) {
  const warn = []; if (!j || typeof j != 'object' || Array.isArray(j)) return { spec: null, warn: j == null ? [] : ['"zombieLooks" must be an object: the default zombie mix is used.'] };
  const s = {};
  if (typeof j.preset == 'string' && j.preset) { s.preset = j.preset.replace(/[^a-z0-9_]/gi, '').slice(0, 24); if (!ZLPOOL[s.preset] && !zlOwnPresets()[s.preset]) warn.push('Unknown zombie mix "' + s.preset + '": the map\'s default is used.') }
  const out = (o, what) => { const r = {}; if (!o || typeof o != 'object') return r; let unk = 0;
    for (const k in o) { if (!zlId(k)) continue; const w = zlNum(o[k], 0, ZLSPEC.maxOutW); if (w == null) continue; r[k] = w; if (!ZLOUT[k]) unk++ }
    if (unk) warn.push(unk + ' unknown outfit' + (unk > 1 ? 's' : '') + ' in ' + what + ' (kept, not dealt).'); return r };
  if (Array.isArray(j.groups)) { s.groups = j.groups.slice(0, ZLSPEC.maxGroups).filter(g => g && typeof g == 'object').map((g, i) => ({ n: (typeof g.n == 'string' && g.n.trim() ? g.n.trim() : 'Group ' + (i + 1)).replace(/[<>]/g, '').slice(0, ZLSPEC.maxName), w: zlNum(g.w, 0, ZLSPEC.maxW) ?? 1, out: out(g.out, 'a group') }));
    if (j.groups.length > ZLSPEC.maxGroups) warn.push('Only the first ' + ZLSPEC.maxGroups + ' zombie groups are used.') }
  if (j.women != null) { const v = zlNum(j.women, 0, 1); if (v == null) warn.push('"women" must be a number from 0 to 1.'); else s.women = v }
  if (j.variety != null) { const v = zlNum(j.variety, 0, 1); if (v == null) warn.push('"variety" must be a number from 0 to 1.'); else s.variety = v }
  if (j.big && typeof j.big == 'object') s.big = out(j.big, 'the Brutes');
  return { spec: Object.keys(s).length ? s : null, warn };
}
// a spec made ready for dealing (cached by its text): { groups: [{n, w, out}], big, vary }
const ZLRES = new Map();
function zlResolve(spec, base) {
  const key = JSON.stringify([spec || null, base || '']); let P = ZLRES.get(key); if (P) return P;
  const own = spec && spec.preset && zlOwnPresets()[spec.preset], B = own ? zlResolve(own, base) : ZLPOOL[spec && spec.preset] || ZLPOOL[base] || ZLPOOL.suburb;
  let groups = (spec && spec.groups || B.groups).map(g => ({ n: g.n, w: +g.w || 0, out: Object.keys(g.out || {}).reduce((o, k) => { if (ZLOUT[k] && !ZLOUT[k].big && g.out[k] > 0) o[k] = g.out[k]; return o }, {}) }))
    .filter(g => g.w > 0 && Object.keys(g.out).length);
  if (!groups.length) groups = B.groups.map(g => ({ n: g.n, w: g.w, out: Object.assign({}, g.out) }));
  if (spec && spec.women != null) for (const g of groups) {                           // women's share inside each group
    const ks = Object.keys(g.out), F = ks.filter(k => ZLOUT[k].sex == 'f'), M = ks.filter(k => ZLOUT[k].sex != 'f'), sf = F.reduce((a, k) => a + g.out[k], 0), sm = M.reduce((a, k) => a + g.out[k], 0);
    if (sf && sm) { for (const k of F) g.out[k] = g.out[k] / sf * spec.women; for (const k of M) g.out[k] = g.out[k] / sm * (1 - spec.women) }
    for (const k of ks) if (!(g.out[k] > 0)) delete g.out[k];
    if (!Object.keys(g.out).length) g.w = 0 }
  groups = groups.filter(g => g.w > 0); if (!groups.length) groups = B.groups;
  let big = spec && spec.big ? Object.keys(spec.big).reduce((o, k) => { if (ZLOUT[k] && ZLOUT[k].big && spec.big[k] > 0) o[k] = spec.big[k]; return o }, {}) : null;
  if (big && !Object.keys(big).length) big = null; if (!big && B.big) big = B.big;
  P = { n: B.n, groups, big, vary: spec && spec.variety != null ? spec.variety : B.vary != null ? B.vary : 1 };
  if (ZLRES.size > 64) ZLRES.clear(); ZLRES.set(key, P); return P;
}
// ---------- share codes: ZAP1- + base64 of the spec's JSON (like the Game Balance codes) ----------
function zlCode(spec) { const t = JSON.stringify(spec || {}); try { return 'ZAP1-' + btoa(unescape(encodeURIComponent(t))) } catch (e) { return 'ZAP1-' + Buffer.from(t, 'utf8').toString('base64') } }
function zlUncode(code) {
  const m = String(code || '').trim().match(/^ZAP1-([A-Za-z0-9+/=]+)$/); if (!m) return { spec: null, warn: ['Not a zombie mix code (they start with ZAP1-).'] };
  let t; try { t = decodeURIComponent(escape(atob(m[1]))) } catch (e) { try { t = Buffer.from(m[1], 'base64').toString('utf8') } catch (e2) { t = null } }
  let j; try { j = JSON.parse(t) } catch (e) { return { spec: null, warn: ['That code is damaged.'] } }
  return zlSpecClean(j);
}
// ---------- presets: the built-in pools and the player's own (saved with the game, S.zap) ----------
function zlOwnPresets() { try { return (typeof S != 'undefined' && S && S.zap) || {} } catch (e) { return {} } }
function zlPresets() {
  const L = Object.keys(ZLPOOL).map(id => ({ id, n: ZLPOOL[id].n, own: 0 })), O = zlOwnPresets();
  for (const id in O) L.push({ id, n: O[id].name || id, own: 1 }); return L;
}
// save the spec as one of the player's presets; returns its id
function zlPresetSave(name, spec) {
  if (typeof S == 'undefined' || !S) return null; const n = String(name || '').replace(/[<>]/g, '').trim().slice(0, ZLSPEC.maxName) || 'My mix';
  const id = 'my_' + n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20) || 'my_mix';
  const sp = Object.assign({}, spec || {}); if (sp.preset == id) delete sp.preset;               // never a preset of itself
  (S.zap || (S.zap = {}))[id] = Object.assign(sp, { name: n }); ZLRES.clear(); try { if (typeof save == 'function') save() } catch (e) {} return id;
}
function zlPresetDel(id) { if (typeof S != 'undefined' && S && S.zap && S.zap[id]) { delete S.zap[id]; ZLRES.clear(); try { if (typeof save == 'function') save() } catch (e) {} } }
// a preset's full spec (its groups written out), for the editor to start from
function zlPresetSpec(id) { const own = zlOwnPresets()[id]; if (own) { const s = JSON.parse(JSON.stringify(own)); delete s.name; return s }
  const P = ZLPOOL[id]; if (!P) return null; return { preset: id, groups: P.groups.map(g => ({ n: g.n, w: g.w, out: Object.assign({}, g.out) })) } }

// ---------- which pool a new zombie comes from ----------
// the map's: its file's "zombieLooks" (HS.zlk), else ZLMAP by built-in map, else 'suburb'; inside a spawn zone that has
// its own "looks" (HS.ZLZ, boxes), that zone's. Returns { id, P } where id names the pool for the wave's look lists.
function zlBase() { try { const m = typeof mapId != 'undefined' && ZLMAP[mapId]; if (m && ZLPOOL[m]) return m } catch (e) {} return 'suburb' }
function zlPoolAt(x, y) {
  try { if (typeof HS != 'undefined' && HS) {
    if (HS.ZLZ && x != null) for (const Z of HS.ZLZ) if (x >= Z.r[0] && x <= Z.r[2] && y >= Z.r[1] && y <= Z.r[3]) return { id: 'z:' + Z.id, P: zlResolve(Z.zl, zlBase()) };
    if (HS.zlk) return { id: 'm', P: zlResolve(HS.zlk, zlBase()) } } } catch (e) {}
  return { id: 'm', P: zlResolve(null, zlBase()) };
}

// ---------- previews (the Map Workshop's horde preview, the Character Lab) ----------
// a look's whole baked sheet as a canvas (kept for previews only, not the game's page)
const ZLPV = new Map();
function zlPvSheet(L) {
  const k = L.t + '|' + zlKey(L); let c = ZLPV.get(k); if (c) return c;
  const B = zlBake(L).buf; c = document.createElement('canvas'); c.width = B.w; c.height = B.h;
  const g = c.getContext('2d'), im = g.createImageData(B.w, B.h); im.data.set(B.d); g.putImageData(im, 0, 0);
  if (ZLPV.size > 96) ZLPV.clear(); ZLPV.set(k, c); return c;
}
// draw look L facing d8 (0 E … 7 NE, as the game) in pose kind ('idle' | 'walk' | 'atk') frame f, feet at x, y, s times bigger
function zlPvDraw(g, L, d8, kind, f, x, y, s) {
  const c = zlPvSheet(L), [c0, n] = ZLFR[kind] || ZLFR.idle, col = c0 + ((f % n) + n) % n, row = ZLD5.indexOf(ZLDIR[d8]); s = s || 1;
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (ZLFLIP[d8]) g.scale(-1, 1);
  g.drawImage(c, col * ZLCW, row * ZLCH, ZLCW, ZLCH, -ZLAX * s, -ZLAY * s, ZLCW * s, ZLCH * s); g.restore();
}
// a horde from pool P: n looks (seeded, so the same each time) walking round a ring in a w×h box; t in seconds
function zlPvLooks(P, n, seed) { const rnd = zlRng(seed || 1), L = []; for (let i = 0; i < n; i++) L.push(zlMake(rnd, P, i == n - 1 ? 2 : i % 6 == 5 ? 1 : 0)); return L }
function zlPvHorde(g, looks, w, h, t, s) {
  s = s || 1; const n = looks.length, cx = w / 2, cy = h / 2 + 10 * s, rx = w / 2 - 20 * s, ry = Math.max(8, h / 2 - 34 * s), A = [];
  for (let i = 0; i < n; i++) { const a = t * .35 + i * Math.PI * 2 / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, dir = Math.atan2(Math.cos(a) * ry, -Math.sin(a) * rx);
    A.push({ L: looks[i], x, y, d8: ((Math.round(dir / (Math.PI / 4)) % 8) + 8) % 8, f: Math.floor(t * 7 + i * 1.7) }) }
  A.sort((p, q) => p.y - q.y); for (const p of A) zlPvDraw(g, p.L, p.d8, 'walk', p.f, p.x, p.y, s);
}
