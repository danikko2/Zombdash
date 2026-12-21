//# dev/miniboss-panel.js — Mini-boss developer tools: Game Balance → Mini-bosses (built from the tables) and the Test Room's mini-boss panel
// Test mode only (S.dev), like the rest of Game Balance and the Test Room; nothing here shows in normal play.
// Game Balance rows say "(now)" when a change reaches bosses already out, "(respawn)" when it only reaches new ones.
// Test Room keys: M a mini-boss at the pointer (Shift+M: next variant) · N the panel · K clear mini-bosses · O overlays.
// The panel also shows a boss's abilities and rules, tests one ability, changes its numbers, and exports, duplicates
// and loads boss definitions (docs/BOSS-FORMAT.md). Community bosses loaded here stay on this device (mbStoreSave).
// None of it runs in the Workshop's test area (the same room, open to every player).

// ---------- Game Balance → Mini-bosses (called from balInit in dev/balance-editor.js) ----------
function mbBal(add) {
  const OO = [['off', 'Off (the old five)'], ['on', 'On (the new mini-bosses)']], g = 'mb';
  add('Mon', g, 'Switch', 'Boss waves use the new mini-bosses (test mode only until approved)', MBG, 'on', 0, 0, 0, OO);
  add('Mtele', g, 'Switch', 'Attack warnings on the ground (arcs, lanes, wave areas, landing marks)', MBG, 'tele', 0, 0, 0, [['test', 'Test Room only'], ['on', 'Everywhere'], ['off', 'Never']]);
  add('Mdzv', g, 'Switch', 'Sonic scream: strength of the screen effect × (0 = none; the slow and scattered shots stay)', MBG, 'dazeV', 0, 1, .05);
  if (typeof mbArtBal == 'function') mbArtBal(add, g);
  const s1 = 'When each tier comes';
  add('Ms2', g, s1, 'Free play: tier 2 from wave', MBG.sched, 't2', 10, 200, 10); add('Ms3', g, s1, 'Free play: tier 3 from wave', MBG.sched, 't3', 10, 300, 10);
  add('Msp', g, s1, 'Free play: two tier-3 bosses from wave', MBG.sched, 'pair', 10, 400, 10);
  add('Mc2', g, s1, 'Campaign (wave 10): tier 2 from map number', MBG.camp, 't2', 1, 30, 1); add('Mc3', g, s1, 'Campaign (wave 10): tier 3 from map number', MBG.camp, 't3', 1, 30, 1);
  for (const a in MBA) add('Mw' + a, g, s1, 'How often boss waves bring the ' + MBA[a].n + ' family (0 = never)', MBG.pool, a, 0, 10, 1);
  const s2 = 'Scaling (respawn)';
  ['1 player', '2 players', '3 players (each boss)', '4 players (each boss)'].forEach((n, i) => add('Mp' + (i + 1), g, s2, 'Health × with ' + n, MBG.pl, i, .1, 5, .05));
  add('Mx3', g, s2, 'Extra bosses with 3-4 players', MBG, 'extra34', 0, 3, 1);
  add('Mhh', g, s2, 'Health × on Hard', MBG, 'hard', .5, 5, .05); add('Mhd', g, s2, 'Damage × on Hard (now)', MBG, 'dmg', .5, 5, .05);
  add('Mgr', g, s2, 'Health × every 20 waves past the tier\'s first', MBG, 'grow', 1, 4, .05); add('Mgs', g, s2, 'Speed × every 20 waves past the tier\'s first', MBG, 'spGrow', 1, 2, .05);
  add('Mzd', g, s2, 'Damage boss attacks do to ordinary zombies × (now; 0 = none)', MBG, 'zdmg', 0, 5, .1);
  add('Mlh', g, s2, 'Campaign: + health share for every level past the first (0 = none)', MBG.lvl, 'hp', 0, 1, .01); add('Mld', g, s2, 'Campaign: + damage share for every level past the first (0 = none)', MBG.lvl, 'dmg', 0, 1, .01);
  const sAc = 'Mini-boss acid and gas (pools, sprays, clouds)';
  for (let t = 0; t < ZT.length; t++) { const T = ZT[t]; if (!T || T.boss || T.mb || T.sv || !(T.n || (typeof ZC != 'undefined' && ZC[t]))) continue; if (MBG.acidImmune[t] == null) MBG.acidImmune[t] = 0;
    add('Mai' + t, g, sAc, 'Immune: ' + ((typeof ZC != 'undefined' && ZC[t] && ZC[t].n) || T.n), MBG.acidImmune, t, 0, 0, 0, [['0', 'No'], ['1', 'Yes']]) }
  const s2e = 'As an elite in a regular wave (respawn; only the Test Room spawns elites for now)';
  [0, 1, 2].forEach(i => { add('Meh' + (i + 1), g, s2e, 'Tier ' + (i + 1) + ' elite: health ×', MBG.elite.hp, i, .05, 2, .05); add('Med' + (i + 1), g, s2e, 'Tier ' + (i + 1) + ' elite: damage ×', MBG.elite.dmg, i, .1, 3, .05);
    add('Met' + (i + 1), g, s2e, 'Tier ' + (i + 1) + ' may be an elite', MBG.eliteTiers, i, 0, 0, 0, [['0', 'No'], ['1', 'Yes']]) });
  const s3 = 'Stagger each point of damage builds, by gun (now)';
  for (const k in MBG.stg) add('Mg' + k, g, s3, k == 'other' ? 'Other guns, fire and lightning' : k[0].toUpperCase() + k.slice(1), MBG.stg, k, 0, 6, .05);
  // every number of every official boss, straight from the field tables (miniboss/format.js, miniboss/abilities.js,
  // miniboss/rules.js): a new field, ability or rule gets its row by itself. Community bosses are tuned in the Test Room panel.
  const rows = (pre, sub, lab, spec, obj) => { for (const f of spec) { const P = f.k.split('.'), fld = P.pop(), o = P.length ? mbGet(obj, P.join('.')) : obj; if (!o) continue; const id = pre + f.k.replace(/\./g, '');
    if (f.t == 'num') add(id, g, sub, lab + f.doc + (f.re ? ' (respawn)' : ''), o, fld, f.mn, f.mx, f.st || 1);
    else if (f.t == 'enum') add(id, g, sub, lab + f.doc, o, fld, 0, 0, 0, f.of.map(v => [v, v]));
    else if (f.t == 'bool') add(id, g, sub, lab + f.doc, o, fld, 0, 0, 0, [['0', 'No'], ['1', 'Yes']]) } };
  const OPN = { lt: 'is less than', lte: 'is at most', gt: 'is more than', gte: 'is at least' };
  for (const a in MBA) { const A = MBA[a]; if (A.community) continue;
    if (MBE[a]) rows('Me' + a, 'Encounter: ' + A.n + ' family (next boss wave)', '', MBF.enc, MBE[a]);
    A.tiers.forEach((D, i) => {
      const s = D.n + ' (' + A.n + ' tier ' + (i + 1) + ')', id = 'M' + a + i;
      rows(id, s, '', MBF.tier, D); rows(id, s, '', MBF.size, D); if (!(MBART[a] && MBART[a].done)) { const n0 = BALR.length; rows(id + 'art', s, 'Placeholder art: ', MBF.art, D.art);   // none once its sheet art is approved
        for (const e of BALR.slice(n0)) if (/^(lgs|lgr|lgk|lgw|lgt)$/.test(e.f)) e.hid = () => !(D.art.legs > 0) }   // no legs: their settings do nothing, hidden
      if (!D.noStg) rows(id, s, '', MBF.stagger, D);
      for (const sec in MBFPAS) if (D[MBFPAS[sec]]) rows(id + sec, s, '', MBF[sec], D[MBFPAS[sec]]);
      D.wp.forEach((w, j) => rows(id + 'wp' + j, s, 'Weak point "' + w.id + '": ', MBF.wp, w));
      for (const an in D.atk) { const B = D.atk[an], K = MBAB[B.k]; rows(id + 'ab' + an, s, 'Ability "' + an + '" (' + K.label + '): ', MBABC.concat(K.P), B) }
      for (const R of D.ai) { const lab = 'Rule "' + R.id + '" (' + R.use.join(' then ') + (R.on != 'tick' ? ', on ' + R.on : '') + '): ', rid = id + 'ru' + R.id; rows(rid, s, lab, MBF.rule, R);
        for (const k in R.when) { const C = MBCOND[k], v = R.when[k], st = C.mx <= 3 ? .01 : C.mx <= 180 ? .1 : 1;
          if (C.t == 'num') add(rid + k, g, s, lab + 'when: ' + C.doc, R.when, k, C.mn, C.mx, st);
          else if (C.t == 'ops' || C.t == 'near') { for (const op of mbfOps) if (v[op] != null) add(rid + k + op, g, s, lab + 'when: ' + C.doc + ' ' + OPN[op], v, op, C.mn, C.mx, st);
            if (v.r != null) add(rid + k + 'r', g, s, lab + 'when: … within this radius, px', v, 'r', 10, 800, 1); if (v.k != null) add(rid + k + 'k', g, s, lab + 'when: … within this × the ability\'s reach', v, 'k', .1, 3, .01) } } }
    }) }
  // Game Balance → Boss abilities: every feature of every official family, switched on or off tier by tier (what each tier
  // has by default is the design; the rest are there to try). A feature is a group of abilities, rules or passives
  // (the "features" list of a definition, miniboss/format.js). Takes effect at once, also on bosses already out.
  const ON = [['1', 'On'], ['0', 'Off']];
  for (const a in MBA) { const A = MBA[a]; if (A.community) continue;
    A.tiers.forEach((D, i) => { for (const F of D.feat || []) add('Mf' + a + i + F.id, 'mba', A.n + ' family: ' + D.n + ' (tier ' + (i + 1) + ')', F.n, D.fon, F.id, 0, 0, 0, ON) }) }
}
{ const bo0 = balOpen; balOpen = function () { const r = bo0.apply(this, arguments);
  try { if (!S.dev || (BALT != 'mb' && BALT != 'mba')) return r; const b = ui.querySelector('.bbody'); if (!b || ui.querySelector('#mbnote')) return r;
    const d = document.createElement('p'); d.id = 'mbnote'; d.className = 'note'; d.style.cssText = 'text-align:left;margin:4px';
    d.textContent = BALT == 'mba' ? 'Switch each mini-boss feature on or off, tier by tier, to find which work and how many is too many. The defaults are the design; changes reach bosses already out. Try them in the TEST ROOM (M spawns one at the pointer).' : 'The new mini-bosses. Changes reach bosses already out, except "(respawn)" rows, which only new ones pick up. Try them in the TEST ROOM: M spawns one at the pointer, N opens the mini-boss panel (spawn, force states, overlays).';
    b.insertBefore(d, b.firstChild) } catch (e) {} return r } }

// ---------- Test Room: the mini-boss panel ----------
// TRMB: the panel's picks. v: variant (archetype, tier); n: how many; at: 'ptr' pointer / 'sp' a spawn point / 'ring' round the
// player; w: the wave they scale for; sup: the room's support spawning on/off (the room has no waves of its own)
const TRMB = { a: null, i: 0, n: 1, at: 'ptr', w: 10, role: 'dedicated', fw: 0, enc: 0, tw: { n: 0, r: 0, s: 0 }, sup: 0, left: 0, t: 0, el: null, open: 0, tab: 'spawn', txt: '', msg: [], stored: 0 };
// the developer's Test Room only: never in normal play, never in the Workshop's test area
const trmbOK = () => !!TRX && !TRX.ws && !!S.dev;
const trmbEsc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const trmbVars = () => { const L = []; for (const a in MBA) MBA[a].tiers.forEach((D, i) => L.push([a, i, D.n + (MBA[a].community ? ' *' : '')])); return L };
function trmbPick() { if (!TRMB.a || !MBA[TRMB.a]) { TRMB.a = Object.keys(MBA)[0]; TRMB.i = 0 } const T = MBA[TRMB.a].tiers; if (!T[TRMB.i]) TRMB.i = 0; return T[TRMB.i] }
function trmbSpawn(x, y) {
  const D = trmbPick(); if (!D) return []; const out = [], m = typeof msWorld == 'function' ? msWorld(P) : { x: P.x + 200, y: P.y };
  for (let k = 0; k < TRMB.n; k++) {
    let px = x, py = y;
    if (px == null) { if (TRMB.at == 'ring') { const a = Math.random() * 6.283; px = P.x + Math.cos(a) * 240; py = P.y + Math.sin(a) * 200 }
      else if (TRMB.at == 'sp') { const T0 = TRX; let z0 = null; TRX = null; try { z0 = spawnZ(D.t) } finally { TRX = T0 } if (z0) { zs.splice(zs.indexOf(z0), 1); px = z0.x; py = z0.y } else { px = m.x; py = m.y } }
      else { px = m.x + (k ? (k % 2 ? 1 : -1) * 70 * Math.ceil(k / 2) : 0); py = m.y } }
    const z = mbMake(D.t, px, py, { wave: TRMB.w, role: TRMB.role }); if (TRS.frz) { z._spm = z.spm; z.spm = 0 } zs.push(z); out.push(z);
  }
  if (TRMB.fw && !TRMB.enc && out.length) trmbWave(out, D);
  return out;
}
// FULL WAVE (panel toggle): the boss you picked comes with the horde its boss wave would bring: that wave's share of
// zombies (the wave's normal count × the encounter's "pop" share), in the game's own mix for that wave number
// (trmbWavePick), with the encounter's reinforcements while the boss lives. It trickles in round you like RUN ENCOUNTER.
function trmbWave(bz, D) {
  // an elite comes with a whole regular wave instead: its normal count and mix, no boss-wave rules
  const a = D.a || TRMB.a, el = TRMB.role == 'elite', E = el ? { pop: 1, alive: 0, gap: .6, mix: null, rein: null, cut: 0 } : Object.assign({}, (MBA[a] && MBA[a].community ? MBE0 : MBE[a]) || MBE0);
  MBX = { a, i: TRMB.i, n: bz.length, t: D.t, E, bz, rt: (E.rein && E.rein.every) || 0, rn: 0, dead: 0, room: 1 };
  let nz = 20; try { nz = zWaveCount(TRMB.w) } catch (e) {} TRMB.left = Math.max(1, Math.round(nz * mbPop(E, TRMB.i))); TRMB.sup = 1; TRMB.t = .5; TRMB.tw = { n: 0, r: 0, s: 0 };
}
// one zombie type as the game's spawner would pick it on wave w: the types unlocked by then, their weights, and the caps
// on ranged and special zombies (its tally kept apart from the real game's). null = nothing fits right now.
function trmbWavePick(w) {
  if (typeof zPool != 'function') return null; const w0 = wave, T0 = ZD.tw; wave = w; ZD.tw = TRMB.tw;
  try { const C = zCen(), A = zPool().filter(([t]) => zFits(t, C) === true), t = A.length ? zRoll(A) : null; if (t != null) zTally(t); return t } catch (e) { return null } finally { wave = w0; ZD.tw = T0 }
}
// the boss the force buttons act on: the one nearest the pointer (else all of them)
function trmbSel() { const L = zs.filter(z => z.mbo && z.hp > 0); if (!L.length) return []; if (TRMB.all) return L; const m = typeof msWorld == 'function' ? msWorld(P) : P;
  return [L.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]] }
function trmbClear(what) { if (what == 'boss') { zs = zs.filter(z => !z.mbo); MBPJ = []; MBHZ = [] } else if (what == 'zomb') zs = zs.filter(z => ZT[z.t].boss); MBDEAD = [] }
// a whole encounter in the room: the bosses the planned boss wave of wave TRMB.w would bring, and its support horde
// trickling in (support spawning on), with its reinforcements while a boss lives
function trmbEncounter() {
  const A0 = MBA[TRMB.a], D0 = trmbPick(), E0 = Object.assign({}, MBE[TRMB.a] || MBE0);   // a community boss: its own encounter; an official one: what that wave would bring
  const L = A0 && A0.community ? { a: TRMB.a, i: TRMB.i, n: Math.max(1, Math.min(+E0.n || 1, D0.max || 3)), t: D0.t, E: E0 } : mbPlan(TRMB.w); TRMB.a = L.a; TRMB.i = L.i; const n0 = TRMB.n; TRMB.n = L.n; trmbClear('boss'); TRMB.enc = 1; let bz; try { bz = trmbSpawn() } finally { TRMB.enc = 0 } TRMB.n = n0; TRMB.tw = { n: 0, r: 0, s: 0 };
  MBX = Object.assign(L, { bz, rt: (L.E.rein && L.E.rein.every) || 0, rn: 0, dead: 0, room: 1 });
  let nz = 20; try { nz = zWaveCount(TRMB.w) } catch (e) {} TRMB.left = Math.round(nz * mbPop(L.E, L.i)); TRMB.sup = 1; TRMB.t = 0; trmbDraw();
}
function trmbTick(dt) {
  const X = MBX; if (!TRX || !X || !X.room) return;
  const live = X.bz.some(z => z.hp > 0 && zs.includes(z)), R = X.E.rein || {};
  if (live && R.every > 0 && X.rn < (R.max || 0)) { X.rt -= dt; if (X.rt <= 0) { const k = Math.min(R.n || 0, R.max - X.rn); TRMB.left += k; X.rn += k; X.rt = R.every } }
  if (!live && X.bz.length && !X.dead) { X.dead = 1; if (+X.E.cut) TRMB.left = 0 }
  if (!TRMB.sup || TRMB.left <= 0) return; TRMB.t -= dt; if (TRMB.t > 0) return;
  if (X.E.alive > 0 && mbSupAlive() >= X.E.alive) { TRMB.t = .3; return }
  let t = X.E.mix ? mbMix(X.E.mix) : null; if (t == null) t = trmbWavePick(TRMB.w); if (t == null) t = Math.random() < .75 ? 0 : 1;   // the game's own mix for that wave
  const a = Math.random() * 6.283; trAdd(t, P.x + Math.cos(a) * 300, P.y + Math.sin(a) * 260); TRMB.left--; TRMB.t = .6 * (X.E.gap == null ? 1 : +X.E.gap);
}
{ const u0 = upd; upd = function (dt) { try { if (TRX && mode == 'play') { trmbTick(dt); if (TRMB.open) trmbInfo() } } catch (e) {} return u0.apply(this, arguments) } }

// keys (capture, like the room's own)
function trmbKeys(e) {
  if (!trmbOK() || mode != 'play') return 0; const k = (e.key || '').toLowerCase();
  if (k == 'm') { if (e.shiftKey) { const L = trmbVars(); let j = L.findIndex(v => v[0] == TRMB.a && v[1] == TRMB.i); j = (j + 1) % L.length; TRMB.a = L[j][0]; TRMB.i = L[j][1]; trmbDraw() } else trmbSpawn(); return 1 }
  if (k == 'n') { TRMB.open = TRMB.open ? 0 : 1; if (TRMB.open && !TRMB.stored) { TRMB.stored = 1; try { const L = mbStoreLoad().filter(r => !r.ok); if (L.length) TRMB.msg = L.map(r => 'A saved boss was skipped: ' + (r.errors || [])[0]) } catch (x) {} } trmbDraw(); return 1 }
  if (k == 'k') { trmbClear('boss'); return 1 }
  if (k == 'o') { MBDBG.on = MBDBG.on ? 0 : 1; trmbDraw(); return 1 }
  return 0;
}
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || e.repeat) return; if (trmbKeys(e) && e.preventDefault) { e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);

// the panel (a small HTML box at the right; N opens and closes it)
function trmbDo(c, v) {
  const sel = () => trmbSel();
  if (!trmbOK()) return;
  if (c == 'var') { const j = v.lastIndexOf(':'); TRMB.a = v.slice(0, j); TRMB.i = +v.slice(j + 1) }
  else if (c == 'tab') TRMB.tab = v;
  else if (c == 'use') { for (const z of sel()) if (z.mbo.D === trmbPick()) mbForce(z, 'use:' + v) }
  else if (c == 'ab') trmbNudge(v);
  else if (c == 'def') trmbDef(v);
  else if (c == 'n') TRMB.n = +v; else if (c == 'at') TRMB.at = v; else if (c == 'w') TRMB.w = +v;
  else if (c == 'spawn') trmbSpawn(); else if (c == 'enc') trmbEncounter();
  else if (c == 'clr') trmbClear(v); else if (c == 'reset') { trmbClear('boss'); trmbClear('zomb'); MBX = null; TRMB.left = 0; TRMB.sup = 0 }
  else if (c == 'fw') TRMB.fw = TRMB.fw ? 0 : 1; else if (c == 'ceil') MBTRC = MBTRC ? 0 : 1; else if (c == 'role') TRMB.role = TRMB.role == 'elite' ? 'dedicated' : 'elite';
  else if (c == 'sup') TRMB.sup = TRMB.sup ? 0 : 1; else if (c == 'all') TRMB.all = TRMB.all ? 0 : 1;
  else if (c == 'f') { for (const z of sel()) mbForce(z, v) }
  else if (c == 'dbg') { if (v == 'on') MBDBG.on = MBDBG.on ? 0 : 1; else MBDBG[v] = MBDBG[v] ? 0 : 1 }
  else if (c == 'bal') { pauseMenu(); balOpen('mb'); return }
  else if (c == 'close') TRMB.open = 0;
  trmbDraw();
}
function trmbDraw() {
  if (typeof document == 'undefined' || !document.createElement) return;
  if (!TRMB.el) { const d = TRMB.el = document.createElement('div'); d.id = 'trmb';
    d.style.cssText = 'position:fixed;right:8px;top:60px;z-index:60;background:#000c;color:#eee;font:12px monospace;padding:6px 8px;border-radius:5px;max-width:340px;max-height:80vh;overflow:auto;line-height:1.5';
    for (const ev of ['keydown', 'keyup', 'keypress']) d.addEventListener && d.addEventListener(ev, e => { e.stopPropagation && e.stopPropagation() });   // typing in the panel never reaches the game
    const stop = e => { e.stopPropagation && e.stopPropagation() }; for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) d.addEventListener && d.addEventListener(ev, stop);
    d.addEventListener && d.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-c]'); if (b) trmbDo(b.dataset.c, b.dataset.v) });
    (document.body && document.body.appendChild) && document.body.appendChild(d) }
  const d = TRMB.el; if (!trmbOK() || !TRMB.open) { d.style.display = 'none'; return } d.style.display = 'block';
  const B = (c, v, t, on) => `<button data-c="${c}" data-v="${v}" style="margin:1px;padding:1px 5px;font:11px monospace;background:${on ? '#3a6a30' : '#222'};color:#eee;border:1px solid #555;border-radius:3px">${t}</button>`;
  const D = trmbPick();
  const ta = d.querySelector && d.querySelector('#trmbt'); if (ta) TRMB.txt = ta.value;
  const head = `<b>MINI-BOSS PANEL</b> ${B('close', '', '×')}<br>` + trmbVars().map(v => B('var', v[0] + ':' + v[1], trmbEsc(v[2]), v[0] == TRMB.a && v[1] == TRMB.i)).join('') + '<br>' +
    [['spawn', 'SPAWN + FORCE'], ['ab', 'ABILITIES + RULES'], ['def', 'DEFINITION']].map(t => B('tab', t[0], t[1], TRMB.tab == t[0])).join('') + '<hr style="border-color:#444">';
  let body = '';
  if (TRMB.tab == 'ab') body = trmbAbHtml(D, B);
  else if (TRMB.tab == 'def') body = trmbDefHtml(B);
  else body = 'How many ' + [1, 2, 3, 4].map(n => B('n', n, n, TRMB.n == n)).join('') + '<br>' +
    'Where ' + [['ptr', 'pointer'], ['sp', 'spawn point'], ['ring', 'round you']].map(o => B('at', o[0], o[1], TRMB.at == o[0])).join('') + '<br>' +
    'Scale for wave ' + [10, 30, 50, 70].map(w => B('w', w, w, TRMB.w == w)).join('') + '<br>' +
    'As ' + B('role', '', TRMB.role == 'elite' ? 'ELITE (small bar, elite health)' : 'dedicated boss', TRMB.role == 'elite') + (TRMB.role == 'elite' && !+MBG.eliteTiers[Math.min(TRMB.i, 2)] ? ' <span style="color:#fa0">this tier is normally not an elite</span>' : '') + '<br>' +
    'M and SPAWN bring ' + B('fw', '', TRMB.fw ? 'FULL WAVE ' + TRMB.w + (TRMB.role == 'elite' ? ': a whole regular wave + the elite' : ': the boss + its horde') : 'the boss alone', TRMB.fw) + '<br>' +
    B('spawn', '', 'SPAWN ' + (D ? trmbEsc(D.n.toUpperCase()) : '')) + B('enc', '', 'RUN ENCOUNTER') + B('sup', '', 'support spawning ' + (TRMB.sup ? 'ON' : 'off'), TRMB.sup) + B('ceil', '', 'room ceiling ' + (MBTRC ? 'ON (wall crawlers run on it)' : 'off'), MBTRC) + '<br>' +
    B('clr', 'boss', 'clear mini-bosses') + B('clr', 'zomb', 'clear zombies') + B('reset', '', 'reset encounter') + '<br>' +
    '<b>Force</b> (' + B('all', '', TRMB.all ? 'all bosses' : 'nearest the pointer', TRMB.all) + ')<br>' +
    [['stagger', 'fill stagger'], ['kneel', 'kneel'], ['attack', 'attack'], ['quake', 'shockwave'], ['recover', 'recover'], ['stun', 'stun'], ['guard', 'guard'], ['expose', 'weak point open'], ['breakwp', 'pop weak point'], ['rage', 'rage'], ['regen', 'regenerate']].map(o => B('f', o[0], o[1])).join('') + '<br>' +
    '<b>Overlays</b> ' + B('dbg', 'on', MBDBG.on ? 'ON' : 'off', MBDBG.on) + ['box', 'wp', 'rng', 'st', 'path', 'pop'].map(k => B('dbg', k, k, MBDBG[k])).join('') + '<br>' +
    B('bal', '', 'GAME BALANCE → MINI-BOSSES');
  d.innerHTML = head + body + '<div id=trmbi style="margin-top:4px;white-space:pre;color:#ccc"></div>' +
    '<div style="color:#999;margin-top:4px">M spawn (with its horde when FULL WAVE is on) · Shift+M next · N panel · K clear · O overlays · * = community boss</div>';
  const t2 = d.querySelector && d.querySelector('#trmbt'); if (t2) t2.value = TRMB.txt;
  trmbInfo();
}
function trmbInfo() {
  const el = typeof document != 'undefined' && document.getElementById && document.getElementById('trmbi'); if (!el || !TRMB.open) return;
  const L = zs.filter(z => z.mbo && z.hp > 0).slice(0, 4).map(z => { const M = z.mbo; return M.D.n + ' ' + M.st + ' hp ' + Math.ceil(z.hp) + '/' + Math.ceil(z.mh) + ' stg ' + M.stg.toFixed(0) + '/' + mbStgMax(z).toFixed(0) + Object.keys(M.wp).map(k => ' ' + k + ' ' + (M.wp[k].s.map(p => Math.ceil(p.hp)).join('+') || 'popped')).join('') });
  const t = (L.join('\n') || 'no mini-bosses') + (MBX && MBX.room ? '\n' + (TRMB.fw ? 'full wave ' + TRMB.w : 'encounter') + ': horde still to come ' + TRMB.left + ', alive ' + mbSupAlive() : '');
  if (el.textContent != t) el.textContent = t;
}
// ---------- the panel's ABILITIES + RULES page: what the picked boss can do, with its numbers ----------
// a rule in words
function trmbRuleText(R) {
  const W = []; for (const k in R.when) { const C = MBCOND[k], v = R.when[k]; if (C.t == 'num' || C.t == 'bool' || C.t == 'fx') W.push(C.j + ' ' + v); else W.push(C.j + (v.r != null ? ' in ' + v.r + 'px' : v.k != null ? ' in ' + v.k + '× reach' : '') + mbfOps.filter(o => v[o] != null).map(o => ' ' + ({ lt: '<', lte: '≤', gt: '>', gte: '≥' })[o] + ' ' + v[o]).join('')) }
  return R.id + ': ' + R.use.join(' → ') + (R.on != 'tick' ? ' · on ' + R.on : '') + (W.length ? ' · when ' + W.join(', ') : '') + ' · priority ' + R.pri + (R.w != 1 ? ' · weight ' + R.w : '') + (R.cd ? ' · every ' + R.cd + 's at most' : '') + (R.max ? ' · ' + R.max + '× only' : '');
}
function trmbAbHtml(D, B) {
  if (!D) return ''; let h = '<b>' + trmbEsc(D.n) + '</b>: abilities (TEST uses one now, on the bosses under Force)<br>';
  for (const an of Object.keys(D.atk)) { const A = D.atk[an], K = MBAB[A.k]; h += B('use', an, 'TEST ' + an) + ' <span style="color:#9cf">' + K.label + '</span><br>';
    for (const f of MBABC.concat(K.P)) { const v = A[f.k]; if (f.t == 'num') h += '&nbsp;' + f.j + ' <b>' + (+(+v).toFixed(3)) + '</b>' + B('ab', an + '|' + f.k + '|-1', '−') + B('ab', an + '|' + f.k + '|1', '+') + '<br>'; else if (f.t == 'enum') h += '&nbsp;' + f.j + ' <b>' + trmbEsc(v) + '</b>' + B('ab', an + '|' + f.k + '|1', 'next') + '<br>' } }
  h += '<b>Rules</b> (highest priority that passes wins)<br>' + (D.ai.length ? D.ai.slice().sort((a, b) => b.pri - a.pri).map(R => trmbEsc(trmbRuleText(R))).join('<br>') : 'none: it uses the first ability in reach') + '<br>';
  h += '<span style="color:#999">States: ' + D.states.join(', ') + '. Weak points: ' + (D.wp.map(w => w.id + ' (open in ' + w.in.join(', ') + ')').join('; ') || 'none') + '</span>';
  return h;
}
// − / + on one number of one ability of the picked boss (within the field's limits; bosses already out use it at once)
function trmbNudge(v) {
  const [an, key, dir] = v.split('|'), D = trmbPick(), A = D && D.atk[an], K = A && MBAB[A.k], f = K && MBABC.concat(K.P).find(f => f.k == key); if (!f) return;
  if (f.t == 'enum') { A[key] = f.of[(f.of.indexOf(A[key]) + 1) % f.of.length]; return }
  const nv = Math.max(f.mn, Math.min(f.mx, +(A[key] + (+dir) * (f.st || 1)).toFixed(4))), old = A[key]; A[key] = nv;
  const bad = (K.check && K.check(A)) || (A.wind + A.rec + A.cd < MBF.minCycle ? 'too fast' : ''); if (bad) A[key] = old;
}
// ---------- the panel's DEFINITION page: export, duplicate, check and load boss definitions ----------
function trmbDefHtml(B) {
  const A = MBA[TRMB.a], com = A && A.community;
  return '<b>' + trmbEsc(A ? A.n : '') + '</b> ' + (com ? '(community boss, on this device)' : '(official)') + '<br>' +
    B('def', 'export', 'EXPORT') + B('def', 'dup', 'DUPLICATE AS A COPY') + (com ? B('def', 'remove', 'REMOVE') : '') + B('def', 'copy', 'copy text') + '<br>' +
    '<textarea id=trmbt spellcheck=false style="width:100%;height:150px;background:#111;color:#cfc;font:10px monospace;border:1px solid #555"></textarea><br>' +
    B('def', 'check', 'CHECK') + B('def', 'load', 'LOAD THIS TEXT') + (typeof MBEX == 'object' ? Object.keys(MBEX).map(k => B('def', 'ex:' + k, 'example: ' + k)).join('') : '') + '<br>' +
    '<div style="color:#fc8;white-space:pre-wrap">' + TRMB.msg.map(trmbEsc).join('\n') + '</div>' +
    '<span style="color:#999">The format: docs/BOSS-FORMAT.md. A loaded boss is a community boss (*): Test Room only, never in waves.</span>';
}
function trmbDef(v) {
  const ta = TRMB.el && TRMB.el.querySelector && TRMB.el.querySelector('#trmbt'); if (ta) TRMB.txt = ta.value;
  const say = r => { TRMB.msg = r.ok ? ['OK' + (r.arch ? ': loaded "' + r.name + '" (' + r.tiers.length + (r.tiers.length == 1 ? ' variant)' : ' tiers)') : ': this definition is valid.')].concat(r.warnings.map(w => 'note: ' + w)) : r.errors.map(e => '✗ ' + e).concat(r.warnings.map(w => 'note: ' + w)) };
  const sel = r => { if (r.ok && r.arch) { TRMB.a = r.arch; TRMB.i = 0; mbStoreSave() } };
  if (v == 'export') { TRMB.txt = mbExportText(TRMB.a); TRMB.msg = ['Exported "' + MBA[TRMB.a].n + '" as it is now.'] }
  else if (v == 'copy') { try { navigator.clipboard.writeText(TRMB.txt) } catch (e) {} TRMB.msg = ['Copied.'] }
  else if (v == 'check') say(mbCheck(TRMB.txt));
  else if (v == 'load') { const r = mbLoad(TRMB.txt, { replace: true }); say(r); sel(r) }
  else if (v == 'dup') { const A = MBA[TRMB.a]; let id = TRMB.a.replace(/^c:/, '').slice(0, 26) + '-copy', n = 2; while (MBA['c:' + id]) id = id.replace(/-copy\d*$/, '') + '-copy' + n++;
    TRMB.txt = mbExportText(TRMB.a, { id, name: (A.n + ' copy').slice(0, 24) }); const r = mbLoad(TRMB.txt, {}); say(r); sel(r) }
  else if (v == 'remove') { const n = MBA[TRMB.a] && MBA[TRMB.a].n; if (mbUnload(TRMB.a)) { TRMB.msg = ['Removed "' + n + '".']; TRMB.a = null; mbStoreSave() } }
  else if (v.slice(0, 3) == 'ex:' && typeof MBEX == 'object' && MBEX[v.slice(3)]) { TRMB.txt = MBEX[v.slice(3)]; const r = mbLoad(TRMB.txt, { replace: true }); say(r); sel(r) }
}
// the panel closes with the room
{ const e0 = trEnd; trEnd = function () { const r = e0.apply(this, arguments); TRMB.open = 0; MBX = null; MBDEAD = []; MBPJ = []; MBHZ = []; try { trmbDraw() } catch (e) {} return r } }
