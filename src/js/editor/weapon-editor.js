//# editor/weapon-editor.js — Weapon Editor (Workshop → WEAPON EDITOR): the weapon library (search, groups, drafts, weapons of your own), and the shared pixel editor's host for a weapon: its picture, the grip points and how it is held, any survivor holding it in a preview the game draws (stand, walk, fire, reload, any aim), its gameplay numbers, a test against zombies, files and copies. Applying to the game's files is the developer tool dev/weapon-publish.js.
// ---------- weapon editor ----------
// A weapon in the editor is its picture (one frame on a roomy canvas, pointing right) plus plain data kept with it (D.ext):
//   pts  {p grip, f second hand or null, t barrel tip, s butt or null (worked out), o shoulder rest or null}, in canvas pixels
//   cls  'pistol' | 'rifle' | 'heavy'      hold  'extend' | 'chest' | 'shoulder' | 'hip' | 'over'      kick  recoil px, or null for the class's
//   st   its gameplay numbers (weapons/weapon-custom.js: wxGet)
//   box  [x, y, w, h]: where the picture it opened with sits on the canvas, so an unchanged weapon goes back the very same size
//        (a picture's blank edge counts in the game); null once the picture is resized or replaced
// While it is previewed or tested it is put on its slot in the game's tables (wxLook, wxPut) and the game's own put back after.
const WECLS = [['pistol', 'Pistol', 'Held in the hands, out in front'], ['rifle', 'Long gun', 'Rifles, shotguns, SMGs'], ['heavy', 'Heavy', 'Miniguns and other big guns: held lower and closer']];
const WEHOLD = [['extend', 'Arms out', 'Both arms straight out, as with a pistol'], ['chest', 'Chest', 'In front of the chest'], ['shoulder', 'Shoulder', 'The butt in the shoulder, raised to the cheek'], ['hip', 'Hip', 'Low at the waist, on the shooting side'], ['over', 'On the shoulder', 'Resting on top of the shoulder, like a launcher']];
const WEPT = { p: ['Grip', '#9BE860', 'Where the shooting hand holds it'], f: ['Second hand', '#6FD3FF', 'Where the other hand holds it'], t: ['Barrel tip', '#FFCF40', 'Bullets and the muzzle flash start here'], s: ['Butt', '#C9B6FF', 'The end that sits in the shoulder (Shoulder hold)'], o: ['Shoulder rest', '#FF9A6B', 'The spot that rests on the shoulder (On the shoulder hold)'] };
const weR5 = v => Math.round(v * 2) / 2, weR1 = v => Math.round(v * 100) / 100;
// which group a weapon is in, from what it fires
function weKind(w) { return !w ? 'gun' : w.ck || w.zl || w.lh || w.bc || w.fh || w.sg ? 'spec' : w.ab ? 'bow' : w.rk ? 'boom' : w.lz ? 'beam' : (w.p || 1) > 1 ? 'shot' : 'gun' }
const WEKN = { gun: 'Guns', shot: 'Shotguns', beam: 'Energy', bow: 'Bows', boom: 'Explosive', spec: 'Special' };

// ----- a weapon's look, read from the game and put back on it -----
// the look of game weapon i as the game draws it now: {b picture, pts, cls, hold, kick}
function weGameLook(i) {
  const g = crGunPx(i, 0, 0); if (!g) return null; const A = (typeof CRGA != 'undefined' && CRGA[i]) || {};
  return { b: peCopy(g.b), pts: { p: g.p.slice(), f: g.f ? g.f.slice() : null, t: g.t.slice(), s: A.s ? A.s.slice() : null, o: A.o ? A.o.slice() : null }, cls: A.cls || (CRG[i] && CRG[i].cls) || 'rifle', hold: crHold(i), kick: A.k != null ? A.k : null };
}
const weShift = (pts, dx, dy) => { const o = {}; for (const k in pts) o[k] = pts[k] ? [weR1(pts[k][0] + dx), weR1(pts[k][1] + dy)] : null; return o };
// the canvas for a picture: roomy, so the weapon can grow, with the picture in the middle
function weCanvas(b) { const w = Math.max(56, b.w + 16), h = Math.max(28, b.h + 12); return { w, h, ox: Math.floor((w - b.w) / 2), oy: Math.floor((h - b.h) / 2) } }
// what the editor holds, as a look the game can wear: the picture cut down to its pixels, the points moved with it
function weLookOf(frame, ext) {
  const B = seBox(frame); if (!B) return null; const q = ext.box; if (q) { B.x0 = Math.min(B.x0, q[0]); B.y0 = Math.min(B.y0, q[1]); B.x1 = Math.max(B.x1, q[0] + q[2] - 1); B.y1 = Math.max(B.y1, q[1] + q[3] - 1) } const w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, b = peBuf(w, h);
  for (let y = 0; y < h; y++) b.d.set(frame.d.subarray(((B.y0 + y) * frame.w + B.x0) * 4, ((B.y0 + y) * frame.w + B.x0 + w) * 4), y * w * 4);
  return { b, pts: weShift(ext.pts, -B.x0, -B.y0), cls: ext.cls, hold: ext.hold, kick: ext.kick, off: [B.x0, B.y0] };
}
// The point the game hangs the weapon from depends on the hold: the butt for Shoulder, the shoulder rest for On the shoulder,
// the grip for the rest. When the butt or rest is left to the game it is worked out from the picture (chars/rig.js); to move
// the weapon it has to be a real point, so it is written down where the game would have put it.
function weAnchorFix(q, L) {
  if (!L) return; const b = L.b, ox = L.off[0], oy = L.off[1];
  if (q.hold == 'shoulder' && !q.pts.s) { let x0 = 0; while (x0 < b.w - 1 && ![...Array(b.h).keys()].some(y => b.d[(y * b.w + x0) * 4 + 3])) x0++; let n = 0, sy = 0; for (let y = 0; y < b.h; y++) for (const x of [x0, x0 + 1]) if (x < b.w && b.d[(y * b.w + x) * 4 + 3]) { n++; sy += y + .5 } q.pts.s = [weR1(x0 + .5 + ox), weR1((n ? sy / n : L.pts.p[1]) + oy)] }
  if (q.hold == 'over' && !q.pts.o) q.pts.o = [weR1(b.w * .45 + ox), weR1(L.pts.p[1] - 1.5 + oy)];
}
// the barrel tip of a picture: just past its rightmost pixels, at their middle
function weTipAuto(b) { const B = seBox(b); if (!B) return [0, 0]; let n = 0, sy = 0; for (let y = B.y0; y <= B.y1; y++) for (const x of [B.x1, B.x1 - 1]) if (x >= 0 && b.d[(y * b.w + x) * 4 + 3]) { n++; sy += y + .5 } return [B.x1 + 1, weR5(n ? sy / n : (B.y0 + B.y1 + 1) / 2)] }
// put numbers on a slot, the special weapons' own numbers too (st.x: only numbers that weapon already has)
const wePutSt = (i, st) => wxPut(i, st);
// run f with look L and numbers st on weapon slot i, then put the game's own back, whatever happens
function weWear(i, L, st, f) { const K1 = wxLookKeep(i), K2 = wxKeep(i); try { if (L) wxLook(i, L); if (st) wePutSt(i, st); return f() } finally { wxLookBack(i, K1); wxBack(i, K2) } }

// ----- what is being edited: one of the game's weapons, or a weapon of your own (worn on the slot it was copied from) -----
function weSrcGame(i) { const w = WP[i], L = w && weGameLook(i); return L ? { key: 'wpn:g' + i, name: w.n, slot: i, look: L, st: wxGet(i), mine: null } : null }
function weSrcMine(r, rec) { if (!r || !rec || !WP[r.from]) return null; let d; try { d = peUnB64(rec.look.b64) } catch (e) { return null } if (d.length != rec.look.w * rec.look.h * 4) return null; const st = Object.assign(wxGet(r.from), rec.st || {}); st.n = r.name;
  return { key: 'wpn:m' + r.id, name: r.name, slot: r.from, look: { b: { w: rec.look.w, h: rec.look.h, d }, pts: rec.look.pts, cls: rec.look.cls, hold: rec.look.hold, kick: rec.look.kick == null ? null : rec.look.kick }, st, mine: r } }
// a look laid on the editor's canvas: → {frame, ext}
function weLay(L, st, C) { C = C || weCanvas(L.b); const frame = peBuf(C.w, C.h), ox = Math.floor((C.w - L.b.w) / 2), oy = Math.floor((C.h - L.b.h) / 2); for (let y = 0; y < L.b.h; y++) frame.d.set(L.b.d.subarray(y * L.b.w * 4, (y + 1) * L.b.w * 4), ((oy + y) * C.w + ox) * 4);
  return { frame, ext: { pts: weShift(L.pts, ox, oy), cls: L.cls, hold: L.hold, kick: L.kick, st: JSON.parse(JSON.stringify(st)), box: [ox, oy, L.b.w, L.b.h] } } }
function weHost(src) {
  const L = src.look, C = weCanvas(L.b), { frame, ext } = weLay(L, src.st, C);
  const we = { src, slot: src.slot, ch: 'dave', aim: 0, sel: 'p', snap: 1, show: 1, tab: 'look', ck: {}, buf: {}, p: null, lk: null, lkv: '', gun0: null };
  // the original, as a look: the game's own for a game weapon (nothing to wear), the stored one for a weapon of your own
  we.orig = src.mine ? { look: L, st: src.st } : null;
  const A = [{ n: 'Stand', k: 'stand', fps: 2 }, { n: 'Walk', k: 'walk', fps: 8 }, { n: 'Fire', k: 'fire', fps: 8 }, { n: 'Walk and fire', k: 'walkfire', fps: 8 }, { n: 'Reload', k: 'reload', fps: 2 }].map(a => Object.assign(a, { frames: D => D.strips[0].f }));
  return { we, id: src.key, title: src.name, kind: 'WEAPON EDITOR' + (src.mine ? ' · YOUR WEAPON' : ''), backLabel: 'Weapons', back: () => weLib(), palName: 'COLOURS IN ' + String(src.name).toUpperCase(),
    doc: { w: C.w, h: C.h, frames: [frame], strips: [{ n: 'Picture', f: [0] }], label: () => 'Picture', ext, onext: () => { if (PED && PED.host.we === we) { peUIHost(); if (PED.cx) weGameplay() } } },
    anims: A, pose: wePose, pvControls: wePvControls, panels: wePanels, overlay: weOverlay, on: weOn, input: weInput, pointer: wePointer, key: weKey, beside: weBeside,
    tools: [['points', 'Grip points', 'T', 'Drag the grip, the second hand, the barrel tip and the other points to where they belong on the picture. The arrow keys move the chosen point one pixel (Shift: half a pixel).', '<circle cx="7" cy="15" r="3"/><circle cx="17" cy="8" r="3"/><path d="M9.500 13.500l5-4"/>']],
    buttons: [['GAMEPLAY', 'gameplay', 'Damage, fire rate, magazine, reload, price and the rest', ''], ['TEST IN GAME', 'test', 'Try it on zombies in a quiet test area, with the numbers on screen. Nothing there is kept', ''], ['FILE…', 'file', 'Export, bring in, make a copy of your own' + (typeof weDevFile == 'function' ? ', apply to the game' : ''), '']] };
}
// side by side (the shared pixel editor's BESIDE list): every other weapon, its picture laid on a canvas the way this one is, so the two
// sit together; then the weapons of your own on this device. Made once per weapon opened; a picture only when it is shown
function weBeside(E) {
  const we = E.host.we; if (we.bsl) return we.bsl; const cur = we.src, g = [], m = [];
  for (let i = 0; i < WP.length; i++) { if (!cur.mine && cur.slot == i || !arsEd(i)) continue; let L = null; try { L = weGameLook(i) } catch (e) {} if (L) g.push({ k: 'g' + i, n: WP[i].n, buf: () => weLay(L, wxGet(i)).frame }) }
  for (const r of (WEMOK ? WEMINE : [])) if (!cur.mine || cur.mine.id != r.id) m.push({ k: 'm' + r.id, n: r.name, buf: async () => { let rec = null; try { rec = await msGet('kv', 'wewpn:' + r.id) } catch (e) {} const S_ = weSrcMine(r, rec); return S_ ? weLay(S_.look, S_.st).frame : null } });
  return we.bsl = [{ g: 'Other weapons', items: g }, { g: 'Your weapons', items: m }];
}
async function weOpen(i) { if (!arsEd(i)) return sfx('deny'); const src = weSrcGame(i); if (!src) return weLib('That weapon\'s picture could not be read.'); sfx('click'); return weOpenWith(src) }
async function weOpenWith(src) { const E = await peOpen(weHost(src)); if (!E) return; try { crImg0(CRDEF[E.host.we.ch]) } catch (e) {} peTip(E.msg || 'Draw on the picture, drag the grip points (T), and watch a survivor hold it on the right. Nothing here changes the game.'); return E }
const weX = E => E.D.ext, weW = E => E.host.we;
// the draft as a look and numbers, worked out once per change
function weNow(E) { const X = weW(E), sig = E.D.ver + '|' + JSON.stringify(E.D.ext); if (X.lkv !== sig) { X.lkv = sig; X.lk = weLookOf(E.D.frames[0], E.D.ext) } return X.lk }
// one change to the weapon's data as one undo step: begin on the first touch of a control, end when it is let go
function weSet(E, name, f, fin) { const D = E.D; if (!D.open) peBegin(D, name, []); f(D.ext); if (fin !== 0) { peEnd(D); peChanged2(1) } else peRedraw(); E.pv.sig = '' }

// ----- the preview: any survivor holding it, drawn by the game's own character code -----
function wePose(E, t) {
  const X = weW(E), D0 = CRDEF[X.ch]; if (!D0) return null; const A = pePvAnims(E)[Math.min(E.pv.anim, pePvAnims(E).length - 1)], kind = A.k, L = weNow(E); if (!L) return null;
  const p = X.p || (X.p = { ci: 0, v: 0, x: 0, y: 0, a: 0, cur: 0, mv: 0, fk: 0, rl: 0, inv: 0, _cr: { dir: 0, turn: 0, ph: 0, mv: 0, idle: 0, hurt: 0, inv: 0 } }), s = p._cr, st = E.D.ext.st;
  p.ci = D0.ci; p.cur = X.slot; p.a = X.aim; s.dir = ((Math.round(X.aim / (Math.PI / 4)) % 8) + 8) % 8; s.turn = 0;
  const sp = 115 * ((CH[D0.ci] || {}).sp || 1), cyc = (typeof CRCYC == 'object' && CRCYC[D0.ci]) || D0.cycle || 84, RL = Math.max(.2, +st.rlt || 1.5), gap = Math.max(.12, +st.r || .3), walk = kind == 'walk' || kind == 'walkfire', fire = kind == 'fire' || kind == 'walkfire';
  s.mv = walk ? 1 : 0; s.ph = ((t * sp / cyc) % 1 + 1) % 1; s.idle = Math.max(0, t); s.hurt = 0;
  p.fk = fire && ((t % gap) + gap) % gap < .07 ? 1 : 0; p.rl = kind == 'reload' ? Math.max(0, RL - ((t % (RL + .8)) + RL + .8) % (RL + .8)) : 0;
  const snap = which => { const o = which == 'orig' ? X.orig : { look: L, st }; return weWear(X.slot, o && o.look, o && o.st, () => crOn(p) ? crSnap(p) : null) }, P0 = snap('mod'); if (!P0) return null;
  return { fi: 0, key: P0.key + '|' + X.ch + '|' + X.aim.toFixed(3) + '|' + X.lkv, w: CRB, h: CRB, paint: which => { const b = X.buf[which] || (X.buf[which] = pxNew(CRB, CRB)), o = which == 'orig' ? X.orig : { look: L, st };
    return weWear(X.slot, o && o.look, o && o.st, () => { const Q = crSnap(p); crPaint(b, Q); if (p.fk > 0) weFlash(b, Q, X.slot); return b }) } };
}
// the muzzle flash, as the game draws it at the barrel tip along the aim (render: orange, yellow, a white core; lasers in blue)
function weFlash(b, P0, i) {
  const w = WP[i]; if (!w || w.rk || w.nf) return; const fs = (typeof FS != 'undefined' && FS[i]) || [10, 6], fw = fs[0], fh = fs[1], ca = Math.cos(P0.qa), sa = Math.sin(P0.qa), C = w.lz ? [[42, 184, 232], [154, 240, 255], [255, 248, 216]] : [[255, 154, 46], [255, 216, 74], [255, 248, 216]];
  const rect = (u0, v0, u1, v1, c) => { for (let u = u0; u < u1; u += .5) for (let v = v0; v < v1; v += .5) pxSet(b, Math.round(P0.T[0] + u * ca - v * sa), Math.round(P0.T[1] + u * sa + v * ca), [c[0], c[1], c[2], 255]) };
  rect(0, -fh / 2, fw, fh / 2, C[0]); rect(1, -fh / 2 + 1.5, 1 + fw * .8, fh / 2 - 1.5, C[1]); rect(1, -fh / 4, 1 + fw * .5, fh / 4, C[2]);
}
function wePvControls(E) {
  const X = weW(E), deg = Math.round(((X.aim * 180 / Math.PI) % 360 + 360) % 360), k = ((Math.round(X.aim / (Math.PI / 4)) % 8) + 8) % 8, exact = Math.abs(X.aim - k * Math.PI / 4) < .001 || Math.abs(X.aim - k * Math.PI / 4 - Math.PI * 2) < .001;
  const cell = q => { if (!q) return `<span class=pedl style="display:flex;align-items:center;justify-content:center;font:600 11px ui-monospace,monospace;color:var(--nm)">${deg}°</span>`; const [n, lab, a] = q, i = ((Math.round(a / 45) % 8) + 8) % 8; return `<button data-a="host:aim" data-k=${i} class="pedb${exact && k == i ? ' on' : ''}" title="Aim ${lab}"><i style="transform:rotate(${a}deg)">${peIc('arrow', 16)}</i><span>${n}</span></button>` };
  return `<div class=pehr><label title="Who holds the weapon in the preview and the test">Held by</label><select data-i="host:ch">${wsChars().map(c => `<option value="${c.id}"${X.ch == c.id ? ' selected' : ''}>${peEsc(c.n)}</option>`).join('')}</select></div>
<button class=pelk data-a="host:sprite" style="margin:6px 0 0" title="Open this survivor in the Sprite Editor. Your work here is kept and comes back when you return">Open ${peEsc(seRefName(X.ch))} in the Sprite Editor</button>
<span class=pek style="margin:12px 0 6px">AIM</span><div class=pedc><div class=pedg>${PEDIRS.map(cell).join('')}</div><div style="flex:1;min-width:0"><input type=range min=0 max=359 step=1 value=${deg} data-i="host:aimd" title="Aim at any angle"><small class=pehn>Any angle, as when aiming with the mouse. The body turns with it as in the game.</small></div></div>`;
}

// ----- the panels on the right: how it is held, and the points -----
function wePanels(E) {
  const X = weW(E), x = weX(E), g0 = weGame0(E), kd = CRGC[x.cls] ? CRGC[x.cls].kick : 1.5, kick = x.kick == null ? kd : x.kick;
  const seg = (L, cur, act) => `<div class="peseg pean">${L.map(([k, n, tip]) => `<button data-a="host:${act}" data-k=${k} class="${cur == k ? 'on' : ''}" title="${tip}">${n}</button>`).join('')}</div>`;
  const pt = k => { const v = x.pts[k], [n, col, tip] = WEPT[k], opt = k == 'f' || k == 's' || k == 'o'; return `<button data-a="host:ptsel" data-k=${k} class="wepb${X.sel == k ? ' on' : ''}" title="${tip}"><i style="--c:${col}"></i>${n}</button>${v ? `<input type=number step=.5 value=${v[0]} data-i="host:pt_${k}_0" title="${n}: pixels from the left of the canvas"><input type=number step=.5 value=${v[1]} data-i="host:pt_${k}_1" title="${n}: pixels from the top of the canvas">` : `<small class=pehn style="grid-column:span 2">${k == 's' ? 'worked out from the picture' : k == 'f' ? 'one-handed' : 'worked out'}</small>`}${opt ? `<button data-a="host:pton" data-k=${k} class=wepx title="${v ? (k == 'f' ? 'Hold it with one hand' : 'Let the game work it out') : 'Place it yourself'}">${v ? '×' : '+'}</button>` : '<span></span>'}` };
  const show = ['p', 'f', 't'].concat(x.hold == 'shoulder' || x.pts.s ? ['s'] : [], x.hold == 'over' || x.pts.o ? ['o'] : []);
  return `<section><span class=pek>HOW IT IS HELD</span><label>Kind of gun</label>${seg(WECLS, x.cls, 'cls')}<label style="display:block;margin-top:8px">Hold</label>${seg(WEHOLD, x.hold, 'hold')}
<div class=pesr><label title="How far the weapon jumps back when it fires, in pixels. It is only the look: it does not move the aim">Recoil</label><input type=range min=0 max=6 step=.5 value=${kick} data-i="host:kick"><input type=number min=0 max=8 step=.5 value=${kick} data-i="host:kickn"></div>
<small class=pehn>${x.kick == null ? 'Using the usual recoil for this kind of gun (' + kd + ').' : 'Its own recoil. <button class=pelk data-a="host:kickoff" style="margin:0;display:inline">Use the usual (' + kd + ')</button>'}</small>
<span class=pek style="margin-top:12px">MOVE IT IN THE HANDS</span><div class=wenp><button data-a="host:nudge" data-k="-1,0" title="One pixel back, toward the body">◀ back</button><button data-a="host:nudge" data-k="0,-1" title="One pixel up">▲ up</button><button data-a="host:nudge" data-k="0,1" title="One pixel down">▼ down</button><button data-a="host:nudge" data-k="1,0" title="One pixel forward, away from the body">forward ▶</button></div>
<small class=pehn>Each press moves the weapon exactly one pixel in the hands (it moves where the hands hold it).</small>
<span class=pek style="margin-top:12px">SIZE</span><div class=pebt><button data-a="host:scale" data-k=.9 title="Make the picture a tenth smaller (its points move with it)">SMALLER</button><button data-a="host:scale" data-k=1.1 title="Make the picture a tenth bigger (its points move with it)">BIGGER</button></div>
<details class=pead2${X.advP ? ' open' : ''}><summary data-a="host:advp">Hold it like another weapon</summary><div class=pehr><label>Like</label><select data-i="host:like">${WP.map((w, i) => arsEd(i) ? `<option value=${i}${(X.like == null ? X.slot : X.like) == i ? ' selected' : ''}>${peEsc(w.n)}</option>` : '').join('')}${WEPRE.length ? '<option disabled>── your presets ──</option>' + WEPRE.map((q, i) => `<option value="p${i}"${X.like == 'p' + i ? ' selected' : ''}>${peEsc(q.n)}</option>`).join('') : ''}</select></div><div class=pebt style="margin-top:6px"><button data-a="host:likego" title="Take its kind, hold and recoil, and put the grip and second hand at the same places along this picture">USE THAT HOLD</button><button data-a="host:presave" title="Keep this weapon's hold as a preset of your own, to use on other weapons">SAVE AS A PRESET</button></div><small class=pehn>A quick start for a new weapon: it copies how a weapon is held, not its picture or numbers.</small></details></section>
<section><span class=pek>POINTS ON THE PICTURE</span><div class=wept>${show.map(pt).join('')}</div><div class=pebt style="margin-top:8px"><button data-a="host:tipauto" title="Put the barrel tip just past the front of the picture">FIND THE BARREL TIP</button></div>
<label class=pechk title="When on, points sit on whole and half pixels (a half is the middle of a pixel)"><input type=checkbox data-i="host:snap"${X.snap ? ' checked' : ''}>Snap to half pixels</label><label class=pechk><input type=checkbox data-i="host:show"${X.show ? ' checked' : ''}>Show the points on the picture</label>
<small class=pehn>Pick the Grip points tool (T) and drag them, or type exact numbers. The arrow keys move the chosen point one pixel.</small></section>`;
}
// the game's own look of this slot (for "moved from where it was"); null for a weapon of your own
function weGame0(E) { const X = weW(E); return X.src.mine ? X.orig.look : X.src.look }
const WEPTC = { p: '#9BE860', f: '#6FD3FF', t: '#FFCF40', s: '#C9B6FF', o: '#FF9A6B' };
function weOverlay(g, o) {
  if (o.under) return; const E = o.E, X = weW(E), x = weX(E); if (!X.show && E.tool != 'points') return; const c = o.c, d = o.d;
  for (const k of ['s', 'o', 'f', 't', 'p']) { const v = x.pts[k]; if (!v) continue; const px = o.ox + v[0] * c, py = o.oy + v[1] * c, r = Math.max(4 * d, Math.min(c * .45, 9 * d)), sel = X.sel == k && E.tool == 'points';
    g.globalAlpha = 1; g.beginPath(); g.arc(px, py, r + (sel ? 3 * d : 0), 0, 7); g.lineWidth = sel ? 3 * d : 2 * d; g.strokeStyle = '#0A0E0C'; g.stroke(); g.lineWidth = sel ? 2 * d : 1.5 * d; g.strokeStyle = WEPTC[k]; g.stroke();
    g.fillStyle = WEPTC[k]; g.fillRect(Math.round(px - 1.5 * d), Math.round(py - 1.5 * d), Math.round(3 * d), Math.round(3 * d));
    g.font = `700 ${Math.round(10 * d)}px Barlow,system-ui,sans-serif`; g.textAlign = 'center'; const lab = WEPT[k][0].toUpperCase(), tw = g.measureText(lab).width + 6 * d, ly = py + (k == 't' || k == 'f' ? -(r + 6 * d) : r + 14 * d); g.fillStyle = 'rgba(10,14,12,.78)'; g.fillRect(px - tw / 2, ly - 9 * d, tw, 12 * d); g.fillStyle = WEPTC[k]; g.fillText(lab, px, ly) }
}
// the Grip points tool: the pointer picks the nearest point and drags it
function wePointer(type, p, e) {
  const E = PED, X = weW(E), x = weX(E), c = peCell(), fx = (p.mx - E.ox) / c, fy = (p.my - E.oy) / c, q = v => X.snap ? weR5(v) : weR1(v);
  if (type == 'hover') { E.cv.style.cursor = 'pointer'; return false }
  if (type == 'down') { let best = null, bd = 1e9; for (const k in x.pts) { const v = x.pts[k]; if (!v) continue; const dd = Math.hypot(v[0] - fx, v[1] - fy); if (dd < bd) { bd = dd; best = k } } if (!best) return false; if (bd > Math.max(3, 14 / c * peDpr())) { best = X.sel && x.pts[X.sel] ? X.sel : best } X.sel = best; peBegin(E.D, 'Move the ' + WEPT[best][0].toLowerCase(), []); x.pts[best] = [q(fx), q(fy)]; E.pv.sig = ''; peUIHost(); peRedraw(); return true }
  if (type == 'move') { if (!x.pts[X.sel]) return true; const n = [q(fx), q(fy)]; if (n[0] != x.pts[X.sel][0] || n[1] != x.pts[X.sel][1]) { x.pts[X.sel] = n; E.pv.sig = ''; wePtLive(E) } return true }
  if (type == 'up') { peEnd(E.D); peChanged2(1); peUIHost(); peTip(WEPT[X.sel][0] + ' at ' + x.pts[X.sel].join(', ') + '. The arrow keys move it one pixel.'); return true }
}
function wePtLive(E) { const X = weW(E), v = weX(E).pts[X.sel]; for (const a of [0, 1]) { const i = E.root.querySelector('[data-i="host:pt_' + X.sel + '_' + a + '"]'); if (i && i !== document.activeElement) i.value = v[a] } }
function weKey(e, k) { const E = PED, X = weW(E), x = weX(E); if (E.tool != 'points' || !k.startsWith('Arrow') || !x.pts[X.sel]) return false; const st = e.shiftKey ? .5 : 1, dx = k == 'ArrowLeft' ? -st : k == 'ArrowRight' ? st : 0, dy = k == 'ArrowUp' ? -st : k == 'ArrowDown' ? st : 0;
  weSet(E, 'Move the ' + WEPT[X.sel][0].toLowerCase(), q => { q.pts[X.sel] = [weR1(q.pts[X.sel][0] + dx), weR1(q.pts[X.sel][1] + dy)] }); peUIHost(); peTip(WEPT[X.sel][0] + ' at ' + x.pts[X.sel].join(', ') + '.'); return true }

// ----- buttons and fields -----
let WEPRE = [];
function weOn(a, el, ev) {
  const E = PED, X = weW(E), x = weX(E), k = el && el.dataset.k;
  if (a == 'aim') { X.aim = +k * Math.PI / 4; E.pv.sig = ''; peUIPrev(); return }
  if (a == 'cls') { weSet(E, 'Kind of gun', q => { q.cls = k }); peUIHost(); return }
  if (a == 'hold') { weSet(E, 'Hold', q => { q.hold = k }); peUIHost(); peTip(k == 'shoulder' ? 'Shoulder hold: the butt point sits in the shoulder.' : k == 'over' ? 'On the shoulder: the shoulder rest point sits on the shoulder.' : ''); return }
  if (a == 'kickoff') { weSet(E, 'Recoil', q => { q.kick = null }); peUIHost(); return }
  if (a == 'ptsel') { X.sel = k; peTool('points', 1); peUIHost(); peRedraw(); return }
  if (a == 'pton') { weSet(E, 'Points', q => { if (q.pts[k]) q.pts[k] = null; else { const B = seBox(E.D.frames[0]) || { x0: 0, y0: 0, x1: E.D.w - 1, y1: E.D.h - 1 }; q.pts[k] = k == 'f' ? [weR5(B.x0 + (B.x1 - B.x0) * .62), weR5(q.pts.p[1] - .5)] : k == 's' ? [B.x0 + .5, weR5((B.y0 + B.y1 + 1) / 2)] : [weR5(B.x0 + (B.x1 - B.x0) * .45), weR5(q.pts.p[1] - 1.5)] } }); X.sel = x.pts[k] ? k : 'p'; peUIHost(); return }
  if (a == 'nudge') { const [dx, dy] = k.split(',').map(Number), L0 = weNow(E); weSet(E, 'Move it in the hands', q => { weAnchorFix(q, L0); for (const n of ['p', 'f', 's', 'o']) if (q.pts[n]) q.pts[n] = [weR1(q.pts[n][0] - dx), weR1(q.pts[n][1] - dy)] }); peUIHost(); const g = weGame0(E), C = weCanvas(g.b), mx = weR1(g.pts.p[0] + C.ox - x.pts.p[0]), my = weR1(g.pts.p[1] + C.oy - x.pts.p[1]); peTip('Moved one pixel. From where it started: ' + (mx ? Math.abs(mx) + ' px ' + (mx > 0 ? 'forward' : 'back') : 'no further forward or back') + ', ' + (my ? Math.abs(my) + ' px ' + (my > 0 ? 'down' : 'up') : 'no higher or lower') + '.'); return }
  if (a == 'scale') return weScale(E, +k);
  if (a == 'tipauto') { weSet(E, 'Find the barrel tip', q => { q.pts.t = weTipAuto(E.D.frames[0]) }); X.sel = 't'; peUIHost(); return }
  if (a == 'advp') { X.advP = !X.advP; return }
  if (a == 'likego') return weLike(E);
  if (a == 'presave') return wePreSave(E);
  if (a == 'gameplay') { if (E.cx) { peCenter(null); return } return weGameplay() }
  if (a == 'cxclose') { peCenter(null); return }
  if (a == 'streset') { weSet(E, 'Reset a number', q => { if (k == 'all') q.st = JSON.parse(JSON.stringify(X.src.st)); else if (k.startsWith('x_')) { if (q.st.x) delete q.st.x[k.slice(2)] } else q.st[k] = X.src.st[k] }); weGameplay(); return }
  if (a == 'sound') { try { sfx(x.st.fsn, null, null, .5) } catch (e) {} return }
  if (a == 'test') return weTest();
  if (a == 'file') return weFile();
  if (a == 'export') { peAnswer(0); return weExportPng() }
  if (a == 'exportw') { peAnswer(0); return weExportFile() }
  if (a == 'import') { peAnswer(0); return sePick(f => weImportPng(f)) }
  if (a == 'dup') { peAnswer(0); return weDup() }
  if (a == 'sprite') { return weToSprite() }
  if (a.startsWith('dev') && typeof weDevOn == 'function') { peAnswer(0); return weDevOn(a, E) }
}
function weInput(k, v, fin, t) {
  const E = PED, X = weW(E), x = weX(E), f = fin ? 1 : 0;
  if (k == 'ch') { X.ch = v; X.p = null; try { crImg0(CRDEF[v]) } catch (e) {} E.pv.sig = ''; return }
  if (k == 'aimd') { X.aim = (+v || 0) * Math.PI / 180; E.pv.sig = ''; if (fin) peUIPrev(); return }
  if (k == 'snap') { X.snap = v ? 1 : 0; return } if (k == 'show') { X.show = v ? 1 : 0; peRedraw(); return } if (k == 'like') { X.like = /^p/.test(v) ? v : +v; return }
  if (k == 'kick' || k == 'kickn') { if (v === '' || !isFinite(+v)) return; weSet(E, 'Recoil', q => { q.kick = Math.max(0, Math.min(8, +v)) }, f); const o = E.root.querySelector('[data-i="host:' + (k == 'kick' ? 'kickn' : 'kick') + '"]'); if (o && o !== document.activeElement) o.value = x.kick; if (fin) peUIHost(); return }
  if (k.startsWith('pt_')) { const [, n, ax] = k.split('_'); if (v === '' || !isFinite(+v) || !x.pts[n]) return; weSet(E, 'Move the ' + WEPT[n][0].toLowerCase(), q => { q.pts[n][+ax] = weR1(+v) }, f); X.sel = n; return }
  if (k == 'st_n') { weSet(E, 'Name', q => { q.st.n = String(v).slice(0, 24) }, f); return }
  if (k == 'st_amt' || k == 'st_fsn') { weSet(E, 'Change a choice', q => { q.st[k.slice(3)] = v }); weGameplay(); return }
  if (k == 'st_nf') { weSet(E, 'Muzzle flash', q => { q.st.nf = v ? 0 : 1 }); weGameplay(); return }
  if (k.startsWith('st_') || k.startsWith('sn_')) { const n = k.slice(3), F = WXF.find(q => q[0] == n) || weXRow(E, n); if (!F || v === '' || !isFinite(+v)) return; const val = Math.max(F[3], Math.min(F[4], +v));
    weSet(E, 'Change ' + F[1].toLowerCase(), q => { if (n.startsWith('x_')) { q.st.x = q.st.x || {}; q.st.x[n.slice(2)] = val } else q.st[n] = val }, f);
    const o = E.root.querySelector('[data-i="host:' + (k.startsWith('st_') ? 'sn_' : 'st_') + n + '"]'); if (o && o !== document.activeElement) o.value = val; weSums(E); if (fin) weGameplay(); return }
  if (t && t.dataset.f) return;
}
// make the picture bigger or smaller (nearest pixel, no new colours), its points with it; one undo step
function weScale(E, k) {
  const D = E.D, fr = D.frames[0], B = seBox(fr); if (!B) return; const w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, nw = Math.max(2, Math.round(w * k)), nh = Math.max(1, Math.round(h * k)); if (nw > D.w - 2 || nh > D.h - 2) { peTip('It can\'t get bigger than the canvas.'); return } if (nw == w && nh == h) { peTip('It is too small to shrink further.'); return }
  if (D.fl) peDrop(D); D.sel = null; const src = peBuf(w, h); for (let y = 0; y < h; y++) src.d.set(fr.d.subarray(((B.y0 + y) * D.w + B.x0) * 4, ((B.y0 + y) * D.w + B.x0 + w) * 4), y * w * 4);
  const sc = peScale(src, nw, nh), ox = Math.floor((D.w - nw) / 2), oy = Math.floor((D.h - nh) / 2), kx = nw / w, ky = nh / h;
  peEdit(D, k > 1 ? 'Bigger' : 'Smaller', [0], () => { fr.d.fill(0); for (let y = 0; y < nh; y++) fr.d.set(sc.d.subarray(y * nw * 4, (y + 1) * nw * 4), ((oy + y) * D.w + ox) * 4); const q = D.ext; q.box = null; for (const n in q.pts) if (q.pts[n]) q.pts[n] = [weR5((q.pts[n][0] - B.x0) * kx + ox), weR5((q.pts[n][1] - B.y0) * ky + oy)] });
  peUIHost(); peChanged2(1); peTip('Now ' + nw + ' × ' + nh + ' pixels (it was ' + w + ' × ' + h + '). Undo puts it back.');
}
// "hold it like": another weapon's kind, hold and recoil, with the grip and second hand at the same places along this picture
function weHoldOf(look) { const w = look.b.w, h = look.b.h, fr = v => v ? [v[0] / w, v[1] / h] : null; return { cls: look.cls, hold: look.hold, kick: look.kick, p: fr(look.pts.p), f: fr(look.pts.f) } }
function weHoldPut(E, Hd, name) { const B = seBox(E.D.frames[0]); if (!B) return; const w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, at = v => [weR5(B.x0 + v[0] * w), weR5(B.y0 + v[1] * h)];
  weSet(E, 'Hold it like ' + name, q => { q.cls = Hd.cls; q.hold = Hd.hold; q.kick = Hd.kick == null ? null : Hd.kick; q.pts.p = at(Hd.p); q.pts.f = Hd.f ? at(Hd.f) : null; q.pts.s = null; q.pts.o = null; q.pts.t = weTipAuto(E.D.frames[0]) }); peUIHost(); peTip('Now held like ' + name + '. Fine-tune the points if they sit a little off on this picture.') }
function weLike(E) { const X = weW(E), v = X.like == null ? X.slot : X.like; if (typeof v == 'string') { const q = WEPRE[+v.slice(1)]; if (q) weHoldPut(E, q.h, q.n); return } const L = weGameLook(v); if (L) weHoldPut(E, weHoldOf(L), 'the ' + WP[v].n) }
async function wePreLoad() { try { const r = await msGet('kv', 'wepre'); WEPRE = r && Array.isArray(r.list) ? r.list.filter(q => q && q.n && q.h && q.h.p) : [] } catch (e) { WEPRE = [] } return WEPRE }
async function wePreSave(E) { const L = weNow(E); if (!L) return; let n = E.D.title + ' hold', k = 2; while (WEPRE.some(q => q.n == n)) n = E.D.title + ' hold ' + k++; WEPRE = WEPRE.concat([{ n: n.slice(0, 40), h: weHoldOf(L) }]).slice(-24); try { await msWrite([['put', 'kv', { k: 'wepre', list: WEPRE }]]) } catch (e) {} peUIHost(); peTip('Saved as the preset “' + n + '”. It is in the list under “Hold it like another weapon”.') }

const weStoreGroup = i => { try { const g = SHG.find(q => q[1].includes(i)); return g ? g[0].charAt(0) + g[0].slice(1).toLowerCase() : 'Special' } catch (e) { return 'Special' } };
// ----- gameplay: the weapon's numbers, each with what it does -----
// a special weapon's own numbers come from Game Balance's list (its label, range and step), read once
function weXRows(E) { const X = weW(E); if (X.xr) return X.xr; const L = []; try { if (typeof balInit == 'function') balInit(); const w = WP[X.slot]; for (const e of BALR) if (e.o === w && !['d', 'r', 'cost'].includes(e.f) && typeof w[e.f] == 'number' && !WXK.includes(e.f)) L.push(['x_' + e.f, e.lab, 'x', e.mn, e.mx, e.st, '']) } catch (e) {} return X.xr = L }
const weXRow = (E, n) => weXRows(E).find(q => q[0] == n);
function weVal(E, n) { const st = weX(E).st; return n.startsWith('x_') ? (st.x && st.x[n.slice(2)] != null ? st.x[n.slice(2)] : WP[weW(E).slot][n.slice(2)]) : st[n] }
function weVal0(E, n) { const X = weW(E); return n.startsWith('x_') ? WP[X.slot][n.slice(2)] : X.src.st[n] }
const weF = v => String(Math.round(v * 1000) / 1000);
function weSumHtml(E) { const st = weX(E).st, per = st.d * st.p, burst = st.r > 0 ? per / st.r : 0, sus = st.r > 0 ? st.mag * per / (st.mag * st.r + st.rlt) : 0, f1 = v => String(Math.round(v * 10) / 10);
  return `<div><b>${f1(st.r > 0 ? 1 / st.r : 0)}</b><small>shots a second</small></div><div><b>${f1(per)}</b><small>damage a shot${st.p > 1 ? ' (' + st.p + ' pellets)' : ''}</small></div><div><b>${f1(burst)}</b><small>damage a second, firing</small></div><div><b>${f1(sus)}</b><small>damage a second, with reloads</small></div><div><b>${Math.round(st.bv * st.bl)}</b><small>pixels of reach</small></div><div><b>${f1(st.mag * st.r)}</b><small>seconds to empty</small></div>` }
function weSums(E) { const el = E.root.querySelector('#wesum'); if (el) el.innerHTML = weSumHtml(E) }
function weGameplay() {
  const E = PED, X = weW(E), st = weX(E).st, w = WP[X.slot], kind = weKind(w), spec = kind == 'spec' || kind == 'bow' || kind == 'boom';
  const row = F => { const n = F[0], v = weVal(E, n), v0 = weVal0(E, n), ch = +v !== +v0, mx = Math.min(F[4], Math.max(v0 * 3, v, F[3] + F[5] * 40)); return `<div class="wegr${ch ? ' ch' : ''}"><label>${F[1]}</label><input type=range min=${F[3]} max=${mx} step=${F[5]} value=${v} data-i="host:st_${n}"><input type=number min=${F[3]} max=${F[4]} step=${F[5]} value=${v} data-i="host:sn_${n}"><button data-a="host:streset" data-k="${n}" title="Back to ${weF(v0)}"${ch ? '' : ' disabled'}>${ch ? '↺ ' + weF(v0) : '·'}</button><small>${F[6] || ''}</small></div>` };
  const grp = (t, keys) => `<span class=pek>${t}</span>${keys.map(k => row(WXF.find(q => q[0] == k))).join('')}`, xr = weXRows(E);
  peCenter(`<div class=wegp><div class=wegh><div><b>GAMEPLAY</b><small>${peEsc(E.D.title)} · these numbers are part of your draft. The game is not changed.</small></div><button data-a="host:streset" data-k=all title="Every number back to where it started">RESET ALL</button><button class=go data-a="host:cxclose" title="Back to the picture (Esc)">BACK TO THE PICTURE</button></div>
<div class=wesum id=wesum>${weSumHtml(E)}</div>
<div class=wegn><label>Name</label><input type=text maxlength=24 value="${peEsc(st.n)}" data-i="host:st_n" title="The name shown in the store and on the HUD"><label>Kind</label><span>${WEKN[kind]}${spec ? ' <small>(how it fires is code: it can\'t be changed here)</small>' : ''}</span></div>
${grp('POWER', ['d', 'p', 'r'])}${grp('ACCURACY AND REACH', ['sp', 'bv', 'bl'])}${grp('MAGAZINE AND RELOAD', ['mag', 'rlt'])}
<div class=wegr><label>Ammo it uses</label><select data-i="host:st_amt" style="grid-column:span 2">${Object.keys(AMI).map(k => `<option value="${k}"${st.amt == k ? ' selected' : ''}>${peEsc(AMI[k].n)}</option>`).join('')}</select><span></span><small>Which ammo you buy and pick up for it.</small></div>
${grp('STORE AND UNLOCKING', ['cost', 'tr'])}${X.src.mine || wxIsNew(X.slot) ? `<div class=wegr><label>In the store</label><span style="grid-column:2/-1;color:var(--nb)">${X.src.mine ? 'Once added to the game it is listed' : 'Listed'} under <b>${peEsc(weStoreGroup(X.src.mine ? X.slot : X.slot))}</b>${X.src.mine ? ', beside the ' + peEsc(WP[X.slot].n) + ', and fires the way that one does' : ''}. Tier 0 means every player has it from the start; tiers 1 to 5 are blueprints bought with Zombie Pts.</span></div>` : ''}${xr.length ? `<span class=pek>ONLY THIS WEAPON</span>` + xr.map(row).join('') : ''}
<span class=pek>SOUND AND FLASH</span><div class=wegr><label>Firing sound</label><select data-i="host:st_fsn">${FSN.map(k => `<option value="${k}"${st.fsn == k ? ' selected' : ''}>${k}</option>`).join('')}</select><button data-a="host:sound" title="Hear it">▶ PLAY</button><span></span><small>Any of the game's firing sounds.</small></div>
<div class=wegr><label>Muzzle flash</label><label class=pechk style="margin:0;grid-column:span 2"><input type=checkbox data-i="host:st_nf"${st.nf ? '' : ' checked'}>Show a flash when it fires</label><span></span><small></small></div>${st.nf ? '' : row(WXF.find(q => q[0] == 'flw')) + row(WXF.find(q => q[0] == 'flh'))}
<div class=wepl><b>Not in the game yet</b><small>These have no rule in the game today, so there is nothing to set. They are on the plan, not hidden: <b>knockback</b>, <b>bullets going through zombies</b> (only the Laser perk does it), <b>ricochet</b>, <b>recoil that moves the aim</b>, a <b>description</b> for the store, <b>upgrade levels</b> (power, fire rate, accuracy, magazine, reload, their costs and top level, a special ability at the top), and <b>campaign unlock rules</b> beyond the blueprint tier.</small></div>
${spec ? '<small class=pehn style="margin-top:10px">This weapon fires in its own way, written in code. Numbers that its code does not read (often pellets, spread or bullet speed) change nothing.</small>' : ''}</div>`);
}

// ----- test in the game -----
let WETEST = null;
function weTest() {
  const E = PED, X = weW(E), L = weNow(E), D0 = CRDEF[X.ch]; if (WETEST) return; if (!L) { peTip('The picture is empty: draw the weapon first.'); return } if (typeof trStart != 'function') { peTip('The test area is not in this build.'); return }
  if (E.cx) peCenter(null); const slot = X.slot;
  try { if (typeof balInit == 'function') balInit() } catch (e) {}
  WETEST = { E, slot, K1: wxLookKeep(slot), K2: wxKeep(slot) }; wxLook(slot, L); wePutSt(slot, E.D.ext.st);
  E.away = 1; E.root.style.display = 'none'; try { peRecWrite(E.D) } catch (e) {}
  trStart({ ws: 1, ci: D0 ? D0.ci : 0, gun: slot, stats: 1, real: 1, lock: 1, title: E.D.ext.st.n + ' (your draft)', back: weTestBack, fail: m => { weTestBack(); peTip(m) } });
  if (!TRX) weTestBack();
}
function weTestBack() { const T = WETEST; if (!T) return; WETEST = null; wxLookBack(T.slot, T.K1); wxBack(T.slot, T.K2); const E = T.E; if (PED !== E) return; E.away = 0; E.root.style.display = ''; mode = 'menu'; peFocus(); peResize(); peTip('Back from the test. Your changes are still a draft here; the game is unchanged.') }

// ----- files and copies -----
function weFile() {
  const E = PED, X = weW(E), row = (a, t, d, cls) => `<button class="pefb ${cls || ''}" data-a="host:${a}"><b>${t}</b><small>${d}</small></button>`;
  peAsk('File', `<div class=pefl>${row('export', 'EXPORT THE PICTURE', 'Save the weapon\'s picture as a PNG, to keep or to open in another program.')}${row('exportw', 'EXPORT THE WEAPON', 'Save everything about it in one file: picture, points, hold and numbers. It can be brought into another Zombdash.')}${row('import', 'BRING IN A PICTURE', 'Use a PNG as the picture (pointing right, up to ' + (E.D.w - 2) + ' × ' + (E.D.h - 2) + ' px). Undo brings yours back.')}${row('dup', 'MAKE A NEW WEAPON FROM THIS', 'Keep this as a weapon of your own under My weapons, to change freely. It is tested in the place of the ' + peEsc(WP[X.slot].n) + ', and a developer can add it to the game.')}${typeof weDevFile == 'function' ? weDevFile(E) : ''}</div>
<p class=pesm>${typeof weDevFile == 'function' && typeof mpOn == 'function' && mpOn() ? '' : 'Drafts, tests and exports never change the game itself. Putting a change into the game for everyone is a developer step.'}</p>`, [['CLOSE', '']]);
}
function weSave(name, bytes, type) { try { const u = URL.createObjectURL(new Blob([bytes], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); peTip('Exported ' + name + ' to your downloads. (A preview inside Claude can\'t download: use the game\'s own page.)') } catch (e) { peTip('The download could not start here.') } }
async function weExportPng() { const E = PED, L = weNow(E); if (!L) return peTip('The picture is empty.'); let png; try { png = await sePng(L.b) } catch (e) { return peTip('The PNG could not be made.') } weSave(seFileName(E.D.ext.st.n) + '-weapon.png', png, 'image/png') }
// everything about a weapon as one file
function weFileData(E) { const L = weNow(E), X = weW(E); return L ? { format: 'zombdash-weapon', version: 1, name: E.D.ext.st.n, from: X.slot, fromName: WP[X.slot].n, look: { w: L.b.w, h: L.b.h, b64: peB64(L.b.d), pts: L.pts, cls: L.cls, hold: L.hold, kick: L.kick }, st: JSON.parse(JSON.stringify(E.D.ext.st)) } : null }
function weExportFile() { const E = PED, o = weFileData(E); if (!o) return peTip('The picture is empty.'); weSave(seFileName(o.name) + '.zdweapon.json', new TextEncoder().encode(JSON.stringify(o)), 'application/json') }
// read a weapon file, refusing anything that is not one: → {name, from, look, st} or an error string
function weFileRead(txt) {
  let o; try { o = JSON.parse(txt) } catch (e) { return 'That is not a weapon file.' } if (!o || o.format != 'zombdash-weapon' || o.version != 1 || !o.look || !o.look.pts) return 'That is not a weapon file.';
  const L = o.look, w = L.w | 0, h = L.h | 0; if (w < 1 || h < 1 || w > 96 || h > 64) return 'Its picture is not a size a weapon can be.'; let d; try { d = peUnB64(String(L.b64)) } catch (e) { return 'Its picture is damaged.' } if (d.length != w * h * 4) return 'Its picture is damaged.';
  const pt = v => Array.isArray(v) && v.length == 2 && v.every(n => typeof n == 'number' && isFinite(n) && Math.abs(n) < 400) ? [weR1(v[0]), weR1(v[1])] : null, p = pt(L.pts.p), t = pt(L.pts.t); if (!p || !t) return 'It has no grip or barrel tip.';
  const from = WP[o.from] ? o.from | 0 : 0, base = wxGet(from), st = {}; for (const F of WXF) { const v = wxNum(o.st && o.st[F[0]], F); st[F[0]] = v == null ? base[F[0]] : v }
  st.n = String(o.name || 'Weapon').replace(/[<>&"]/g, '').trim().slice(0, 24) || 'Weapon'; st.amt = o.st && AMI[o.st.amt] ? o.st.amt : base.amt; st.fsn = o.st && FSN.includes(o.st.fsn) ? o.st.fsn : base.fsn; st.nf = o.st && o.st.nf ? 1 : 0;
  return { name: st.n, from, look: { w, h, b64: peB64(d), pts: { p, t, f: pt(L.pts.f), s: pt(L.pts.s), o: pt(L.pts.o) }, cls: WXCLS.includes(L.cls) ? L.cls : 'rifle', hold: WXHOLD.includes(L.hold) ? L.hold : 'chest', kick: L.kick == null || !isFinite(+L.kick) ? null : Math.max(0, Math.min(8, +L.kick)) }, st };
}
// BRING IN A PICTURE: a PNG becomes the picture, in the middle of the canvas; one undo step
async function weImportPng(file) {
  const E = PED, D = E.D; let px; try { px = await seFilePixels(file) } catch (e) { return peTip(String(e && e.message || 'That picture could not be read.')) } if (PED !== E) return;
  const B = seBox(px); if (!B) return peTip('That picture is empty.'); const w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1;
  if (w > D.w - 2 || h > D.h - 2) return peAsk('That picture is too big', `<p>Its drawing is ${w} × ${h} px. A weapon here can be up to <b>${D.w - 2} × ${D.h - 2}</b> px, at the size it is in the game (one pixel of the picture is one pixel on screen).</p>`, [['OK', 'go']]);
  if (D.fl) peDrop(D); D.sel = null; const ox = Math.floor((D.w - w) / 2), oy = Math.floor((D.h - h) / 2), fr = D.frames[0];
  peEdit(D, 'Bring in a picture', [0], () => { fr.d.fill(0); for (let y = 0; y < h; y++) fr.d.set(px.d.subarray(((B.y0 + y) * px.w + B.x0) * 4, ((B.y0 + y) * px.w + B.x0 + w) * 4), ((oy + y) * D.w + ox) * 4); D.ext.box = null });
  peChanged2(1); peTip('Brought in. Now put the grip points where they belong (T), or use “Hold it like another weapon”.');
}
// weapons of your own: kept on the device
let WEMINE = [], WEMOK = 0;
async function weMineLoad() { if (WEMOK) return WEMINE; try { const r = await msGet('kv', 'wemine'); WEMINE = r && Array.isArray(r.list) ? r.list.filter(x => x && typeof x.id == 'string' && typeof x.name == 'string' && WP[x.from]) : [] } catch (e) { WEMINE = [] } WEMOK = 1; try { await wePreLoad() } catch (e) {} return WEMINE }
async function weMinePut(r, look, st) { await weMineLoad(); WEMINE = WEMINE.filter(x => x.id != r.id).concat([r]); await msWrite([['put', 'kv', { k: 'wemine', list: WEMINE }], ['put', 'kv', { k: 'wewpn:' + r.id, look, st }]]); return r }
async function weMineDel(id) { await weMineLoad(); WEMINE = WEMINE.filter(x => x.id != id); await msWrite([['put', 'kv', { k: 'wemine', list: WEMINE }], ['del', 'kv', 'wewpn:' + id]]); await peDraftClear('wpn:m' + id) }
function weFreeName(n) { let q = n, k = 2; while (WEMINE.some(x => x.name == q) || WP.some(w => w.n == q)) q = n + ' ' + k++; return q.slice(0, 24) }
async function weDup() {
  const E = PED, o = weFileData(E); if (!o) return peTip('The picture is empty.'); await weMineLoad(); const name = weFreeName('New ' + WP[o.from].n), st = Object.assign({}, o.st, { n: name });
  try { await weMinePut({ id: seUid(), name, from: o.from, t: Date.now() }, o.look, st) } catch (e) { return peTip('The copy could not be saved: ' + (e && e.message || e)) } peTip('Saved as “' + name + '”, a new weapon of your own. It is under My weapons in the weapon list.');
}
async function weOpenMine(id) { await weMineLoad(); const r = WEMINE.find(x => x.id == id); if (!r) return weLib('That weapon is no longer on this device.'); let rec = null; try { rec = await msGet('kv', 'wewpn:' + id) } catch (e) {} const src = weSrcMine(r, rec); if (!src) return weLib('That weapon could not be read.'); sfx('click'); return weOpenWith(src) }
// NEW WEAPON: start from any of the game's weapons
let WENEW = null;
function weNewAsk() { WENEW = { from: 0, name: '' }; weNewDraw() }
function weNewDraw() { const N = WENEW; if (!N) return weLib();
  show(wmUnder(weLibPage()) + wmWrap(`<b class=wmt>NEW WEAPON</b><p class=wmp>A new weapon starts as a copy of one of the game's weapons. You then change its picture, how it is held and its numbers.</p>
<label class=wnf><span class=cwk>NAME</span><span class=wnin><input id=wenn maxlength=24 value="${edEsc(N.name)}" placeholder="e.g. Sawn-off" autocomplete=off oninput="WENEW.name=this.value"></span></label>
<label class=wnf><span class=cwk>START FROM</span><span class=wnin><select onchange="WENEW.from=+this.value">${WP.map((w, i) => arsEd(i) ? `<option value=${i}${N.from == i ? ' selected' : ''}>${edEsc(w.n)}</option>` : '').join('')}</select></span></label>
<p class=wmp>It is tested in that weapon's place and fires the way it does. When it is ready, FILE… → ADD TO THE GAME (developer) puts it in the store for every player.</p>${wmBtns('CANCEL', 'WENEW=null;weLib()', 'MAKE IT', 'weNewOk()')}`, 'New weapon', 'wmsm')) }
async function weNewOk() { const N = WENEW; if (!N) return; WENEW = null; await weMineLoad(); const L = weGameLook(N.from); if (!L) return weLib('That weapon\'s picture could not be read.'); const name = weFreeName(String(N.name || '').replace(/[<>&"]/g, '').trim() || 'New ' + WP[N.from].n), st = Object.assign(wxGet(N.from), { n: name }), r = { id: seUid(), name, from: N.from, t: Date.now() };
  try { await weMinePut(r, { w: L.b.w, h: L.b.h, b64: peB64(L.b.d), pts: L.pts, cls: L.cls, hold: L.hold, kick: L.kick }, st) } catch (e) { return weLib('The weapon could not be saved.') } weOpenMine(r.id) }
function weNewFile() { let i; try { i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return; if (f.size > 2e6) return weLib('That file is too big to be a weapon.'); let t = ''; try { t = await f.text() } catch (e) {} weNewFromText(t) }; i.click() } catch (e) {} }
// keep a weapon file as a weapon of your own: → its id, or an error in plain words
async function weFileKeep(t) { const o = weFileRead(t); if (typeof o == 'string') return { err: o }; await weMineLoad(); const name = weFreeName(o.name), r = { id: seUid(), name, from: o.from, t: Date.now() }; try { await weMinePut(r, o.look, Object.assign({}, o.st, { n: name })) } catch (e) { return { err: 'The weapon could not be saved.' } } return { id: r.id } }
async function weNewFromText(t) { const r = await weFileKeep(t); return r.err ? weLib(edEsc(r.err)) : weOpenMine(r.id) }
// open the survivor of the preview in the Sprite Editor (unsaved work here is kept as a recovery copy and offered back)
async function weToSprite() { const E = PED, id = weW(E).ch; if (E.D.fl) peDrop(E.D); if (peDirty(E.D)) { PEKEEP.add(E.D.id); await peRecWrite(E.D) } peClose(); return seOpen(id) }

// ----- the weapon library (Workshop → WEAPON EDITOR) -----
let WELQ = '', WELC = 'all', WELD = new Set(), WELDEL = '';
const WELCH = [['all', 'All'], ['gun', 'Guns'], ['shot', 'Shotguns'], ['beam', 'Energy'], ['bow', 'Bows'], ['boom', 'Explosive'], ['spec', 'Special'], ['draft', 'With a draft'], ['mine', 'My weapons']];
async function weLib(msg) {
  mode = 'menu'; UIS = 'wss'; WELDEL = ''; try { music('menu'); duck(1) } catch (e) {} const h0 = weLibPage(msg); show(h0); wsPaint(); weMinePaint();
  try { await weMineLoad() } catch (e) {} const D = new Set(); try { await Promise.all(WP.map((w, i) => peDraftLoad('wpn:g' + i).then(g => { if (g.draft || g.rec) D.add('wpn:g' + i) })).concat(WEMINE.map(r => peDraftLoad('wpn:m' + r.id).then(g => { if (g.draft || g.rec) D.add('wpn:m' + r.id) })))) } catch (e) {} WELD = D;
  if (UIS != 'wss' || mode != 'menu' || !document.getElementById('well')) return; const h1 = weLibPage(msg); if (h1 != h0) { const q = document.getElementById('welq'), f = q && document.activeElement === q; show(h1); wsPaint(); weMinePaint(); if (f) { const n = document.getElementById('welq'); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length) } catch (e) {} } } }
}
function weLibList() {
  const q = WELQ.trim().toLowerCase(), G = WP.map((w, i) => !arsEd(i) ? { key: 'wpn:?' + i, n: '???', g: weKind(w), pic: arsPic(i, 110, 40), go: `sfx('deny')` } : ({ key: 'wpn:g' + i, n: w.n, g: weKind(w), nw: wxIsNew(i), pic: `<canvas class=wzcv data-wzg="${i}"></canvas>`, go: `weOpen(${i})` })), M = WEMINE.map(r => ({ key: 'wpn:m' + r.id, n: r.name, g: 'mine', id: r.id, pic: `<canvas class=wzcv data-wem="${r.id}"></canvas>`, go: `weOpenMine('${r.id}')` }));
  return G.concat(M).filter(x => (!q || x.n.toLowerCase().includes(q)) && (WELC == 'all' || (WELC == 'draft' ? WELD.has(x.key) : x.g == WELC)));
}
function weLibCards() { const L = weLibList(); return L.length ? L.map(x => `<div class=sec><button data-q=1 class="wzli wzlb" onclick="${x.go}" title="Open ${edEsc(x.n)}">${x.pic}<span>${edEsc(x.n)}</span>${WELD.has(x.key) ? '<i class=sebd title="You have changes to this one that are not in the game">DRAFT</i>' : ''}${x.g == 'mine' ? '<i class="sebd sebm">YOURS</i>' : x.nw ? '<i class="sebd sebm" title="Added to the game from the Weapon Editor">ADDED</i>' : ''}</button>${x.g == 'mine' ? `<button data-q=1 class=sedl onclick="weLibDel('${x.id}')" title="Delete this weapon from this device">${WELDEL == x.id ? 'REALLY DELETE?' : 'DELETE'}</button>` : ''}</div>`).join('') : `<p class=note>${WELC == 'mine' && !WELQ ? 'No weapons of your own yet. Press NEW WEAPON, or open a weapon and use FILE… → MAKE A NEW WEAPON FROM THIS.' : WELC == 'draft' && !WELQ ? 'No drafts. A weapon you change and save as a draft shows here.' : 'Nothing matches.'}</p>` }
function weLibPage(msg) {
  const touch = wsTouch();
  return hubPage('ws', `<section class="hpan wzl" style="--wc:var(--nr)"><div class=wkh><button data-q=1 class=nb onclick="sfx('click');wsHome()" title="Back to the Workshop">${nxi('back')}WORKSHOP${kc('ESC')}</button><div><span class=cwk>WEAPON EDITOR · WEAPONS</span><small>${WP.length} weapons from the game${WEMINE.length ? ' · ' + WEMINE.length + ' of your own' : ''}. Click one to open it.</small></div><button data-q=1 class="nb wkhb" onclick="weNewFile()" title="Bring in a weapon file exported from the Weapon Editor">FROM A FILE</button><button data-q=1 class="nb wkhb wkhg" onclick="sfx('click');weNewAsk()" title="Make a weapon of your own, starting from one of the game's">${nxi('plus', 18)}NEW WEAPON</button></div>
<input type=search id=welq class=wkq placeholder="Search weapons" value="${edEsc(WELQ)}" oninput="weLibSearch(this.value)" autocomplete=off><div class=sech>${WELCH.map(([k, t]) => `<button data-q=1 class="${WELC == k ? 'on' : ''}" onclick="weLibChip('${k}')">${t}${k == 'draft' && WELD.size ? ' · ' + WELD.size : k == 'mine' && WEMINE.length ? ' · ' + WEMINE.length : ''}</button>`).join('')}</div>
${msg ? `<p class=wsmsg2>${msg}</p>` : ''}${touch ? '<p class=skhint>Editing weapons needs a mouse and keyboard.</p>' : ''}<div class="wzlg wzlg-weapon" id=well>${weLibCards()}</div></section>
<section class="hpan wzr" style="--wc:var(--nr)"><b class=wzrt>WEAPON EDITOR</b><p class=wzrd>Redraw a weapon, move it in the hands a pixel at a time, set its numbers, and try it on zombies.</p><span class=cwk>HOW IT WORKS</span><ul class=wzul>${['Your changes are a <b>draft</b> on this device. The game is not changed.', 'The preview shows any survivor holding it, <b>as the game draws it</b>.', '<b>GAMEPLAY</b> has the numbers: damage, fire rate, magazine, reload, price.', '<b>TEST IN GAME</b> tries it on zombies with the numbers on screen.', typeof weDevFile == 'function' && typeof mpOn == 'function' && mpOn() ? '<b>APPLY TO THE GAME</b> and <b>ADD TO THE GAME</b> (developer) put a change or a new weapon into the game for everyone, with a backup.' : 'Putting a change or a new weapon into the game for everyone is a developer step.'].map(t => `<li>${nxi('check', 16)}<span>${t}</span></li>`).join('')}</ul>
<p class=wzrn>Characters get the same tools in the Sprite Editor.</p><button data-q=1 class="np go" onclick="sfx('click');wsHome()">BACK TO WORKSHOP${nxi('back', 18)}</button></section>`);
}
function weLibRefresh() { const el = document.getElementById('well'); if (el) { el.innerHTML = weLibCards(); wsPaint(el); weMinePaint(el) } }
function weLibSearch(v) { WELQ = v; WELDEL = ''; weLibRefresh() }
function weLibChip(k) { WELC = k; WELDEL = ''; sfx('click'); show(weLibPage()); wsPaint(); weMinePaint() }
async function weLibDel(id) { if (WELDEL != id) { WELDEL = id; sfx('click'); return weLibRefresh() } WELDEL = ''; try { await weMineDel(id) } catch (e) {} WELD.delete('wpn:m' + id); sfx('click'); if (UIS == 'wss') { show(weLibPage('Deleted.')); wsPaint(); weMinePaint() } }
function weMinePaint(root) { root = root && root.querySelectorAll ? root : ui; if (!root.querySelectorAll) return; for (const cv of root.querySelectorAll('canvas[data-wem]')) { const id = cv.dataset.wem; msGet('kv', 'wewpn:' + id).then(rec => { if (!rec || !rec.look) return; const L = rec.look, d = peUnB64(L.b64); if (d.length != L.w * L.h * 4) return; cv.width = L.w; cv.height = L.h; cv.style.aspectRatio = L.w + '/' + L.h; cv.style.setProperty('--gw', L.w); const g = cv.getContext('2d'), im = g.createImageData(L.w, L.h); im.data.set(d); g.putImageData(im, 0, 0) }).catch(() => {}) } }
