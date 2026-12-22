//# dev/balance-presets.js — the Balance presets window (test mode; test switch "Balance presets key", off until turned on)
// In a run, L opens a small window at the right of the screen listing the Game Balance presets of one tab: the built-in ones
// (BALPRE), your own (S.balp, saved with SAVE AS PRESET on the balance page) and the game's defaults. Nothing pauses:
//   ↑ ↓      load the preset above or below at once (mid-level: crowd settings change what the zombies do from the next frame;
//            others take effect as the balance page says: new spawns, the next wave or the next run)
//   ← →      another tab that has presets (Crowd, Dynamic spawning, …)
//   Shift+L  put back what this tab had before the last load; press again to swap back (a quick A/B, also with the window shut)
//   L        shut it; clicking a row loads it too
// A preset is marked as loaded when every row of its tab is as the preset would set it (also after changes on the balance page),
// and the window says when the tab matches none. Loading works exactly like LOAD on the balance page (balPreSet): rows the preset
// doesn't name go back to their defaults, other tabs are left alone, and the choice is saved on this device.
DTL.push(['bpre', 'Balance presets key', 'in game, L opens a small window at the side with your Game Balance presets: ↑ ↓ switch preset at once (mid-level), ← → another tab, Shift+L swaps back to the settings before (also with the window shut)']);
const BPW = { open: 0, t: 'cr', el: null, sig: '', prev: {}, msg: '', mt: 0 };
function bpwNow() { return typeof performance != 'undefined' && performance.now ? performance.now() : Date.now() }
function bpwOn() { return DT('bpre') && mode == 'play' }
function bpwTabs() { balInit(); return BALG.map(g => g[0]).filter(t => balPresets(t).length) }
function bpwTab() { const L = bpwTabs(); if (!L.includes(BPW.t)) BPW.t = L[0] || 'cr'; return BPW.t }
function bpwName(t) { const g = BALG.find(q => q[0] == t); return g ? g[1] : t }
// the presets of a tab, with the game's defaults first (unless a built-in one already is just that)
function bpwList(t) { const L = balPresets(t); if (!L.some(p => !Object.keys(p.v || {}).length)) L.unshift({ id: 'def', n: 'Game defaults', d: "Every row of this tab at the game's default (no changes)", v: {} }); return L }
// is every row of tab t as preset v would set it? (the same rule as balPreSet: a row it doesn't name is at its default)
function bpwMatch(t, v) { for (const e of BALR) { if (e.g != t) continue; const x = e.k in v ? balOK(e, v[e.k]) : null, w = x == null ? BALD[e.k] : x, c = e.o[e.f]; if (w !== c && (e.opt || +w != +c)) return 0 } return 1 }
function bpwAt(t) { return bpwList(t).findIndex(p => bpwMatch(t, p.v)) }
// a tab's changes (its rows in S.bal), to put back with Shift+L
function bpwSnap(t) { const o = {}; for (const e of BALR) if (e.g == t && S.bal && e.k in S.bal) o[e.k] = S.bal[e.k]; return o }
function bpwPut(t, o) { S.bal = S.bal || {}; for (const e of BALR) if (e.g == t) delete S.bal[e.k]; Object.assign(S.bal, o); balApply(); try { sv() } catch (q) {} }
// what was loaded: in the window, and (with the window shut) over the player, replacing the last one so quick presses don't pile up
function bpwSay(m, c) { BPW.msg = m; BPW.mt = bpwNow() + 3000;
  try { if (BPW.ft) { const i = FT.indexOf(BPW.ft); if (i >= 0) FT.splice(i, 1); BPW.ft = null } if (!BPW.open && P) FT.push(BPW.ft = { x: P.x, y: P.y - 44, t: m, c: c || '#ffd24a', l: 1 }) } catch (e) {} }
function bpwLoad(t, p) { const b = bpwSnap(t); balPreSet(t, p.v); if (JSON.stringify(b) != JSON.stringify(bpwSnap(t))) BPW.prev[t] = b; sfx('click'); bpwSay(bpwName(t) + ': ' + p.n) }
function bpwStep(d) { const t = bpwTab(), L = bpwList(t); if (!L.length) return; const i = bpwAt(t), j = i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length; bpwLoad(t, L[j]) }
function bpwPick(i) { if (!bpwOn()) return; const t = bpwTab(), p = bpwList(t)[i]; if (p) bpwLoad(t, p) }
function bpwTabStep(d) { const L = bpwTabs(); if (!L.length) return; BPW.t = L[(L.indexOf(bpwTab()) + d + L.length) % L.length]; sfx('click') }
function bpwBack() { const t = bpwTab(), b = BPW.prev[t]; if (!b) { sfx('deny'); bpwSay(bpwName(t) + ': nothing to go back to yet', '#ff9a7a'); return }
  const now = bpwSnap(t); bpwPut(t, b); BPW.prev[t] = now; const i = bpwAt(t), p = i < 0 ? null : bpwList(t)[i]; sfx('click'); bpwSay(bpwName(t) + ': back to ' + (p ? p.n : 'your own settings')) }
function bpwKey(e) {
  if (!bpwOn()) return 0; const k = (e.key || '').toLowerCase();
  if (k == 'l' || e.code == 'KeyL') { if (!e.repeat) { if (e.shiftKey) bpwBack(); else { BPW.open = BPW.open ? 0 : 1; sfx('click') } } return 1 }
  if (!BPW.open) return 0;
  if (k == 'arrowup' || k == 'arrowdown') { if (!e.repeat) bpwStep(k == 'arrowup' ? -1 : 1); return 1 }
  if (k == 'arrowleft' || k == 'arrowright') { if (!e.repeat) bpwTabStep(k == 'arrowleft' ? -1 : 1); return 1 }
  return 0 }
if (typeof addEventListener == 'function') addEventListener('keydown', e => { const t = e.target && e.target.tagName; if (t == 'INPUT' || t == 'TEXTAREA' || t == 'SELECT') return; if (bpwKey(e)) { if (e.preventDefault) e.preventDefault(); if (e.stopImmediatePropagation) e.stopImmediatePropagation() } }, true);
// the window's contents
function bpwHtml() {
  const t = bpwTab(), L = bpwList(t), i = bpwAt(t), T = bpwTabs(), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), p = i < 0 ? null : L[i];
  return `<div style="display:flex;justify-content:space-between;color:#9fc28a;font-size:14px"><span>BALANCE PRESETS</span><span>L shut</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 4px;color:#ffd24a"><span>◀</span><b style="font-weight:normal">${esc(bpwName(t))}${T.length > 1 ? ' <small style="color:#9fc28a">(' + (T.indexOf(t) + 1) + ' of ' + T.length + ')</small>' : ''}</b><span>▶</span></div>
${L.map((q, j) => `<div onclick="bpwPick(${j})" style="cursor:pointer;padding:1px 5px;border-radius:3px;${j == i ? 'background:#2f5a24;color:#fff' : 'color:#d8e6cc'}">${j == i ? '● ' : '○ '}${esc(q.n)}${q.own ? ' <small style="color:#9fc28a">(mine)</small>' : ''}</div>`).join('')}
${i < 0 ? '<div style="padding:1px 5px;color:#ff9a7a">● Your own settings (no preset matches)</div>' : ''}
${p && p.d ? `<div style="margin-top:4px;font-size:13px;line-height:1.1;color:#b6c8a8">${esc(p.d.length > 150 ? p.d.slice(0, 147) + '…' : p.d)}</div>` : ''}
${BPW.msg ? `<div style="margin-top:4px;color:#ffd24a">${esc(BPW.msg)}</div>` : ''}
<div style="margin-top:5px;font-size:13px;line-height:1.1;color:#8fa884">↑ ↓ load · ← → tab · Shift+L back to the one before${t == 'cr' ? '' : '<br>This tab takes effect on new spawns, the next wave or the next run'}</div>` }
// once a frame: shown only in play with the switch on and the window open; redrawn only when something it shows changed
function bpwFrame() {
  try {
    if (BPW.msg && bpwNow() > BPW.mt) BPW.msg = '';
    const vis = BPW.open && bpwOn();
    if (!vis) { if (BPW.el) BPW.el.style.display = 'none'; BPW.sig = ''; return }
    if (!BPW.el) { if (typeof document == 'undefined' || !document.createElement) return; const d = document.createElement('div'); d.id = 'bpwin';
      d.style.cssText = 'position:fixed;right:8px;top:50%;transform:translateY(-50%);z-index:60;width:270px;max-height:70vh;overflow:auto;box-sizing:border-box;padding:6px 8px;background:rgba(8,12,8,.86);border:1px solid #3a5a30;border-radius:6px;font:16px/1.15 VT323,ui-monospace,monospace;color:#e9f1e2;user-select:none';
      if (document.body && document.body.appendChild) document.body.appendChild(d); BPW.el = d }
    BPW.el.style.display = 'block';
    const sig = bpwTab() + '|' + JSON.stringify(S.bal || {}) + '|' + JSON.stringify(S.balp || []) + '|' + BPW.msg;
    if (sig != BPW.sig) { BPW.sig = sig; BPW.el.innerHTML = bpwHtml() }
  } catch (e) {}
}
