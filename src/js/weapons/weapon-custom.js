//# weapons/weapon-custom.js — Weapons as data the Weapon Editor can change: reading and writing one weapon's numbers (wxGet, wxPut), putting an exact picture, points and hold on a gun (wxLook), and applying what was published (data/weapon-edits.js) when the game loads
// ---------- weapons as editable data ----------
// A weapon's numbers live in several tables side by side (WP, MAG, RLT, AMT, FSN, FS). WXF names every one the editor knows:
// [key, label, table or 'wp', min, max, step, what it does in plain words]. A key that is not here is not editable.
const WXF = [
  ['d', 'Damage', 'wp', 0, 200, .25, 'How much health one bullet (or pellet) takes off.'],
  ['r', 'Seconds between shots', 'wp', .02, 5, .005, 'Lower fires faster. 0.1 is ten shots a second.'],
  ['p', 'Pellets per shot', 'wp', 1, 20, 1, 'How many bullets leave the gun at once. A shotgun has several.'],
  ['sp', 'Spread', 'wp', 0, 1, .005, 'How far a bullet can stray from the aim, either side (0 is dead straight; 0.4 is a wide shotgun).'],
  ['mag', 'Magazine', 'MAG', 1, 500, 1, 'Shots before a reload.'],
  ['rlt', 'Reload seconds', 'RLT', .2, 10, .05, 'How long a reload takes.'],
  ['bv', 'Bullet speed', 'wp', 100, 1500, 10, 'Pixels a second.'],
  ['bl', 'Seconds a bullet flies', 'wp', .1, 3, .05, 'Speed times this is how far it reaches.'],
  ['cost', 'Store price', 'wp', 0, 20000, 10, 'Scrap to buy it at a bench.'],
  ['tr', 'Blueprint tier', 'wp', 0, 5, 1, 'Which bench level and blueprint group it belongs to (0 is the starting group).'],
  ['flw', 'Flash length', 'FS0', 0, 40, 1, 'How long the muzzle flash is, in pixels.'],
  ['flh', 'Flash height', 'FS1', 0, 30, 1, 'How tall the muzzle flash is, in pixels.']];
const WXK = WXF.map(f => f[0]);
// one weapon's numbers and choices as plain data: {n, d, r, p, sp, mag, rlt, bv, bl, cost, tr, flw, flh, amt, fsn, nf}
function wxGet(i) {
  const w = WP[i]; if (!w) return null; const fs = (typeof FS != 'undefined' && FS[i]) || [0, 0];
  return { n: w.n, d: w.d, r: w.r, p: w.p, sp: w.sp, mag: MAG[i], rlt: RLT[i], bv: w.bv || (w.rk ? 300 : w.lz ? 900 : 480), bl: w.bl || (w.rk ? 1.5 : w.lz ? .5 : .7), cost: w.cost, tr: w.tr || 0, flw: fs[0], flh: fs[1], amt: AMT[i], fsn: FSN[i], nf: w.nf ? 1 : 0 };
}
const wxNum = (v, f) => { v = +v; if (!isFinite(v)) return null; v = Math.max(f[3], Math.min(f[4], v)); return f[5] >= 1 ? Math.round(v) : Math.round(v * 1000) / 1000 };
// put numbers on weapon i (only the keys given, each kept inside its range); the bullet speed and flight are only written
// when they differ from what the weapon's kind gives anyway, so an untouched weapon's table entry stays as it was
function wxPut(i, st) {
  const w = WP[i]; if (!w || !st) return; const cur = wxGet(i);
  for (const f of WXF) { const k = f[0]; if (st[k] == null) continue; const v = wxNum(st[k], f); if (v == null) continue;
    if (f[2] == 'wp') { if ((k == 'bv' || k == 'bl') && v === cur[k] && w[k] == null) continue; w[k] = v }
    else if (f[2] == 'MAG') MAG[i] = v; else if (f[2] == 'RLT') RLT[i] = v;
    else if (typeof FS != 'undefined') { if (!FS[i]) FS[i] = [0, 0]; FS[i][f[2] == 'FS0' ? 0 : 1] = v } }
  if (typeof st.n == 'string' && st.n.trim()) w.n = st.n.trim().slice(0, 24);
  if (st.amt != null && typeof AMI != 'undefined' && AMI[st.amt]) AMT[i] = st.amt;
  if (typeof st.fsn == 'string' && FSN.includes(st.fsn)) FSN[i] = st.fsn;
  if (st.nf != null) { if (st.nf) w.nf = 1; else delete w.nf }
  // a special weapon's own numbers (st.x): only ones that weapon already has
  if (st.x && typeof st.x == 'object') for (const k in st.x) if (typeof w[k] == 'number' && !WXK.includes(k) && isFinite(+st.x[k])) w[k] = +st.x[k];
}
// what wxPut(i, …) can change, as it is now, so it can be put back exactly (table entries that were absent stay absent)
function wxKeep(i) { const w = WP[i]; return { w: Object.assign({}, w), mag: MAG[i], rlt: RLT[i], amt: AMT[i], fsn: FSN[i], fs: typeof FS != 'undefined' && FS[i] ? FS[i].slice() : null } }
function wxBack(i, K) { const w = WP[i]; for (const k in w) delete w[k]; Object.assign(w, K.w); MAG[i] = K.mag; RLT[i] = K.rlt; AMT[i] = K.amt; FSN[i] = K.fsn; if (typeof FS != 'undefined' && K.fs) FS[i] = K.fs.slice() }
// a gun's look: an exact picture with its points (p grip, f support hand, t barrel tip, s butt, o shoulder rest), class,
// hold and recoil. L = {b: {w, h, d}, pts, cls, hold, kick}. wxLookKeep / wxLookBack put the game's own back.
const WXCLS = ['pistol', 'rifle', 'heavy'], WXHOLD = ['extend', 'chest', 'shoulder', 'hip', 'over'];
function wxDrop(i) { if (typeof CRGB != 'undefined') for (const k in CRGB) if (k.startsWith(i + '_')) delete CRGB[k]; if (typeof CRGP != 'undefined') for (const k in CRGP) if (k.startsWith(i + '_')) delete CRGP[k] }
function wxLook(i, L) {
  if (typeof CRGA == 'undefined' || !L || !L.b || !L.pts || !L.pts.p || !L.pts.t) return false; const P_ = L.pts, A = { cls: WXCLS.includes(L.cls) ? L.cls : 'rifle', p: P_.p.slice(), t: P_.t.slice(), rows: [] };
  if (P_.f) A.f = P_.f.slice(); if (P_.s) A.s = P_.s.slice(); if (P_.o) A.o = P_.o.slice(); if (L.kick != null && isFinite(+L.kick)) A.k = Math.max(0, Math.min(8, +L.kick));
  CRGX[i] = { b: { w: L.b.w, h: L.b.h, d: new Uint8ClampedArray(L.b.d) } }; CRGA[i] = A; if (WXHOLD.includes(L.hold)) CRGHOLD[i] = L.hold; wxDrop(i); return true;
}
function wxLookKeep(i) { return { a: typeof CRGA != 'undefined' ? CRGA[i] : undefined, x: typeof CRGX != 'undefined' ? CRGX[i] : undefined, h: typeof CRGHOLD != 'undefined' ? CRGHOLD[i] : undefined } }
function wxLookBack(i, K) { if (typeof CRGA == 'undefined') return; if (K.a === undefined) delete CRGA[i]; else CRGA[i] = K.a; if (K.x === undefined) delete CRGX[i]; else CRGX[i] = K.x; if (K.h === undefined) delete CRGHOLD[i]; else CRGHOLD[i] = K.h; wxDrop(i) }
// ----- what was applied to the game (data/weapon-edits.js) -----
function wxB64(t) { const s = atob(t), u = new Uint8ClampedArray(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u }
// WXORIG[i]: weapon i as its tables and drawn art have it, kept when an applied edit is put over it (so it can be shown and put back)
const WXORIG = {};
function wxOrigKeep(i) { if (!WXORIG[i]) WXORIG[i] = { st: wxKeep(i), look: null }; return WXORIG[i] }
// numbers: now, before Game Balance reads its defaults
if (typeof WPED == 'object' && WPED) for (const k in WPED) { try { if (WP[+k] && WPED[k].st) { wxOrigKeep(+k); wxPut(+k, WPED[k].st) } } catch (e) {} }
// pictures, points and holds: once the gun art is loaded (chars/guns.js calls this)
function wxArt() { if (typeof WPED != 'object' || !WPED) return; for (const k in WPED) { const e = WPED[k], i = +k; try { if (!WP[i] || !e.art || !e.pts) continue; const d = wxB64(e.art.b64); if (d.length != e.art.w * e.art.h * 4) continue; const O = WXORIG[i] || (WXORIG[i] = { st: null, look: null }); O.look = wxLookKeep(i); wxLook(i, { b: { w: e.art.w, h: e.art.h, d }, pts: e.pts, cls: e.cls, hold: e.hold, kick: e.kick }) } catch (x) {} } }
