//# dev/balance-bar.js — the quick settings bar (test mode; test switch "Quick settings bar", off until turned on)
// In a run, ` (the key left of 1) or the small SETTINGS tab at the bottom opens a bar along the bottom of the screen with your
// starred Game Balance settings (My settings, S.balv.fav: star them on the balance page). Choosing one pauses the game and opens
// its slider over the bar; shutting it carries on at once, so a change can be watched where you stand.
//   `          open or shut the bar (with a slider open: shuts the slider and carries on)
//   ← →        with a slider open: one step down or up (Shift: ten steps) · Tab / Shift+Tab: the next or previous setting
//   Enter Esc  shut the slider · ↺ back to the default
// The bar's + opens the balance page with the run kept paused (also GAME BALANCE on the pause screen), to star more settings.
// Each setting says when a change shows: LIVE, or on new spawns, the next boss, wave or run (balWhen). Changes are the balance
// page's own (balSet): saved on this device, kept in presets and codes. The bar does nothing outside test mode.
DTL.push(['qbar', 'Quick settings bar', 'in game, ` (left of 1) or the SETTINGS tab at the bottom opens a bar with your starred Game Balance settings; choose one to pause the game and move its slider, shut it to carry on']);
const QSTB = { open: 0, k: null, el: null, sig: '' };
const QSTW = { zhp: 'new spawns', sn: 'new spawns', bhp: 'next boss', zc: 'next wave', dyn: 'next wave', dynmb: 'next wave', dynel: 'next wave', dynfp: 'next wave', php: 'next run', bp: 'next run' };
// when a change to a setting shows: 'live', 'new spawns', 'next boss', 'next wave', 'next run' or 'in the store'
function balWhen(e) { const t = (e.lab + ' ' + e.sub).toLowerCase(); if (/next run/.test(t)) return 'next run'; if (/next boss wave/.test(t)) return 'next boss'; if (/\(respawn\)/.test(t)) return 'new spawns'; if (/price|amount per purchase/.test(t)) return 'in the store'; return QSTW[e.g] || 'live' }
function qstOn() { return !!(S.dev && DT('qbar') && mode == 'play') }
// the settings on the bar: the starred ones that still exist, in the order they were starred
function qstList() { balInit(); return balFavs().map(k => BALM[k]) }
function qstSel() { return QSTB.k && BALM[QSTB.k] ? BALM[QSTB.k] : null }
// is the game held? (asked by the main loop every frame)
function qstHold() { return !!(QSTB.k && QSTB.open && qstOn()) }
function qstPlain(s) { return String(s).replace(/<[^>]*>/g, '') }
function qstShort(e) { const s = qstPlain(e.lab).replace(/\s*\([^)]*\)/g, '').replace(/^(.*?): (.)/, (m, a, b) => /^(Ability|Rule|Weak point)/.test(a) ? b : m); return s.length > 26 ? s.slice(0, 25).trim() + '…' : s }
// whose setting it is, when its name alone doesn't say: the gun, the boss, or the tab ("Walker" is in Zombie HP and in Speed)
function qstOf(e) { const sub = qstPlain(e.sub).replace(/\s*\(.*$/, ''); if (e.g == 'guns' || e.g == 'mb' || e.g == 'mba' || e.g == 'dynel') return sub; return qstShort(e).length <= 14 || e.g != 'cr' ? balTabName(e.g) : '' }
function qstVal(e) { const v = e.o[e.f]; if (e.opt) { const o = e.opt.find(q => String(q[0]) == String(v)); return o ? qstPlain(o[1]) : String(v) } return balFmt(v) }
function qstPick(k) { if (!qstOn() || !BALM[k]) return; if (QSTB.k == k) return qstShut(); const was = QSTB.k; QSTB.open = 1; QSTB.k = k; sfx('click'); if (!was) { try { L = R = null; mouse.d = 0; duck(.3) } catch (e) {} } qstDraw(1) }
function qstShut() { if (!QSTB.k) return; QSTB.k = null; try { duck(1); if (typeof document != 'undefined' && document.activeElement && document.activeElement.blur) document.activeElement.blur() } catch (e) {} sfx('click'); qstDraw(1) }
function qstToggle() { if (QSTB.k) return qstShut(); QSTB.open = QSTB.open ? 0 : 1; sfx('click'); qstDraw(1) }
function qstMore() { if (!qstOn()) return; if (QSTB.k) qstShut(); pauseMenu(); balOpen() }
function qstNext(d) { const L_ = qstList(); if (!L_.length) return; const i = L_.findIndex(e => e.k == QSTB.k), e = L_[(i + d + L_.length) % L_.length]; if (e.k != QSTB.k) qstPick(e.k) }
function qstSet(v) { const e = qstSel(); if (!e) return; balSet(BALR.indexOf(e), v); qstUpd() }
// d steps up or down (a list: the next or previous choice)
function qstStep(d) { const e = qstSel(); if (!e) return; const v = e.o[e.f];
  if (e.opt) { const n = e.opt.length, i = e.opt.findIndex(q => String(q[0]) == String(v)); return qstSet(e.opt[(i + Math.sign(d) + n) % n][0]) }
  const x = +v + d * e.st; qstSet(Math.max(e.mn, Math.min(Math.max(e.mx, +v), +x.toFixed(4)))) }
function qstKey(e) {
  if (!qstOn()) return 0;
  if (e.code == 'Backquote' || e.key == '`') { if (!e.repeat) qstToggle(); return 1 }
  if (!QSTB.k) return 0;
  const k = e.key, num = e.target && e.target.tagName == 'INPUT' && e.target.type == 'number', sel = e.target && e.target.tagName == 'SELECT';
  if (k == 'Escape' || k == 'Enter') { if (num && k == 'Enter') qstSet(e.target.value); qstShut(); return 1 }
  if (k == 'Tab') { qstNext(e.shiftKey ? -1 : 1); return 1 }
  if (num || sel) return 2;
  if (k == 'ArrowLeft' || k == 'ArrowDown') { qstStep(e.shiftKey ? -10 : -1); return 1 }
  if (k == 'ArrowRight' || k == 'ArrowUp') { qstStep(e.shiftKey ? 10 : 1); return 1 }
  return e.ctrlKey || e.metaKey || e.altKey ? 0 : 1 }   // the game is held: no other key reaches it (2: typed into a field, kept from the game)
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const r = qstKey(e); if (r) { if (r == 1 && e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);
// ---- drawing: page elements over the game ----
function qstCss() { try { if (document.getElementById('qbcss') || !document.head) return; const st = document.createElement('style'); st.id = 'qbcss';
  st.textContent = `#qbar{position:fixed;left:0;right:0;bottom:0;z-index:61;display:flex;flex-direction:column;align-items:center;pointer-events:none;font:16px/1.15 VT323,ui-monospace,monospace;color:#e9f1e2;user-select:none}
#qbar>*{pointer-events:auto}#qbar button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;border:1px solid #3a5a30;border-radius:5px;background:rgba(20,34,20,.95);padding:4px 9px}#qbar button:hover{border-color:#9be860}
#qbar .qt{border-bottom:0;border-radius:6px 6px 0 0;padding:2px 12px;font-size:14px;color:#9fc28a;background:rgba(8,12,8,.86)}
#qbar .qb{display:flex;gap:5px;width:100%;box-sizing:border-box;overflow-x:auto;padding:6px 8px;background:rgba(8,12,8,.88);border-top:1px solid #3a5a30}#qbar .qb:before,#qbar .qb:after{content:'';margin:auto}
#qbar .qb button{flex:0 0 auto;max-width:210px;line-height:1.1}#qbar .qb b{display:block;font-weight:normal;color:#ffd24a;font-size:17px;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#qbar .qb small{font-size:13px;color:#b6c8a8;white-space:nowrap}#qbar .qb small i{display:block;font-style:normal;font-size:12px;color:#8fa884}
#qbar .qb .ch b:after{content:' •'}#qbar .qb .on{background:#2f5a24;border-color:#9be860}#qbar .qb .on small{color:#fff}
#qbar .qp{width:min(560px,calc(100% - 16px));box-sizing:border-box;padding:8px 12px 10px;margin-bottom:6px;background:rgba(8,12,8,.95);border:1px solid #9be860;border-radius:8px}
#qbar .qp p{margin:0}#qbar .qh{display:flex;justify-content:space-between;gap:8px;color:#9fc28a;font-size:14px}#qbar .qn{font-size:18px;margin:2px 0 6px!important}
#qbar .qr{display:flex;gap:7px;align-items:center}#qbar .qr input[type=range]{flex:1 1 60px;min-width:60px;height:26px;accent-color:#9be860}#qbar .qr input[type=number]{width:76px;box-sizing:border-box;font:inherit;font-size:18px;padding:3px 5px;background:#0e1510;color:#ffd24a;border:1px solid #3a5a30;border-radius:4px;user-select:text}#qbar .qr select{flex:1 1 auto;min-width:0;font:inherit;padding:4px;background:#0e1510;color:#ffd24a;border:1px solid #3a5a30;border-radius:4px}#qbar .qr button{font-size:18px;min-width:34px}
#qbar .qw{padding:0 6px;border-radius:3px;background:#5a4410;color:#ffe27a;white-space:nowrap}#qbar .qw.lv{background:#2f5a24;color:#d8ffc0}#qbar .qf{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:7px;font-size:14px;color:#8fa884}#qbar .qf button{background:#9be860;color:#10160f;border-color:#9be860}`;
  document.head.appendChild(st) } catch (e) {} }
function qstWhenHtml(e) { const w = balWhen(e); return `<span class="qw${w == 'live' ? ' lv' : ''}">${w == 'live' ? 'LIVE' : 'shows: ' + w}</span>` }
function qstHtml() {
  const L_ = qstList(), s = QSTB.open ? qstSel() : null; let h = '';
  if (s) { const v = s.o[s.f];
    h += `<div class=qp><p class=qh><span>${balEsc(balTabName(s.g))} › ${balEsc(qstPlain(s.sub))}</span>${qstWhenHtml(s)}</p><p class=qn>${balEsc(qstPlain(s.lab))}</p><div class=qr><button onclick="qstStep(-1)" title="One step down (←)">−</button>`
      + (s.opt ? `<select id=qbs onchange="qstSet(this.value)">${s.opt.map(o => `<option value="${balEsc(o[0])}"${String(o[0]) == String(v) ? ' selected' : ''}>${balEsc(qstPlain(o[1]))}</option>`).join('')}</select>` : `<input type=range id=qbr min=${s.mn} max=${Math.max(s.mx, v)} step=${s.st} value=${v} style="--v:${balPct(s, v)}%" oninput="qstSet(this.value)"><input type=number id=qbn step=${s.st} value=${balFmt(v)} onchange="qstSet(this.value)">`)
      + `<button onclick="qstStep(1)" title="One step up (→)">+</button><button onclick="qstSet(null)" title="Back to the default">↺</button></div><div class=qf><span>Game paused · default ${balEsc(s.opt ? qstPlain((s.opt.find(o => String(o[0]) == String(BALD[s.k])) || [0, BALD[s.k]])[1]) : balFmt(BALD[s.k]))}</span><button onclick="qstShut()">▶ Carry on</button></div></div>` }
  h += `<button class=qt onclick="qstToggle()">${QSTB.open ? '▼' : '▲'} SETTINGS <span style="color:#6f8a62">\`</span></button>`;
  if (QSTB.open) h += `<div class=qb>${L_.length ? L_.map(e => `<button id=qbb_${e.k} class="${e.k == QSTB.k ? 'on ' : ''}${balIsCh(e) ? 'ch' : ''}" title="${balEsc(balTabName(e.g) + ' › ' + qstPlain(e.sub) + ' › ' + qstPlain(e.lab))}" onclick="qstPick('${e.k}')"><b>${balEsc(qstVal(e))}</b><small>${balEsc(qstShort(e))}${qstOf(e) ? `<i>${balEsc(qstOf(e))}</i>` : ''}</small></button>`).join('') : '<span>No starred settings yet: press + and tap the ☆ before a setting to put it here.</span>'}<button onclick="qstMore()" title="Game Balance (your game stays paused)"><b>+</b><small>add settings</small></button></div>`;
  return h }
// a value moved: only the numbers on screen, so a slider being dragged is never rebuilt
function qstUpd() { try { const e = qstSel(); if (!e) return; const v = e.o[e.f], r = document.getElementById('qbr'), n = document.getElementById('qbn'), s = document.getElementById('qbs'), b = document.getElementById('qbb_' + e.k);
  if (r) { if (+v > +r.max) r.max = v; if (+r.value !== +v) r.value = v; r.style.setProperty('--v', balPct(Object.assign({}, e, { mx: +r.max }), +v) + '%') } if (n && document.activeElement !== n) n.value = balFmt(v); if (s) s.value = v;
  if (b && b.firstChild) { b.firstChild.textContent = qstVal(e); b.classList.toggle('ch', balIsCh(e)) } QSTB.sig = qstSig() } catch (q) {} }
function qstSig() { return QSTB.open + '|' + QSTB.k + '|' + ((S.balv || {}).fav || []).join() + '|' + JSON.stringify(S.bal || {}).length + '|' + (QSTB.open ? qstList().map(qstVal).join() : '') }
function qstDraw(force) { try {
  if (!qstOn()) { if (QSTB.k) { QSTB.k = null; try { duck(mode == 'pause' ? .3 : 1) } catch (e) {} } if (QSTB.el && QSTB.vis) { QSTB.el.style.display = 'none'; QSTB.vis = 0 } QSTB.sig = ''; return }
  if (!QSTB.el) { if (typeof document == 'undefined' || !document.createElement) return; qstCss(); const d = document.createElement('div'); d.id = 'qbar'; if (document.body && document.body.appendChild) document.body.appendChild(d); QSTB.el = d }
  if (!QSTB.vis) { QSTB.el.style.display = 'flex'; QSTB.vis = 1; force = 1 }
  if (QSTB.k && !balFavs().includes(QSTB.k)) return qstShut();
  const now = performance.now(); if (!force && now - (QSTB.t || 0) < 200) return; QSTB.t = now;   // values changed elsewhere (a preset): looked at five times a second
  const g = qstSig(); if (g == QSTB.sig && !force) return; QSTB.sig = g; const sc = QSTB.el.querySelector && QSTB.el.querySelector('.qb'), x = sc ? sc.scrollLeft : 0; QSTB.el.innerHTML = qstHtml(); const s2 = QSTB.el.querySelector && QSTB.el.querySelector('.qb'); if (s2 && x) s2.scrollLeft = x } catch (e) {} }
function qstFrame() { qstDraw(0) }
