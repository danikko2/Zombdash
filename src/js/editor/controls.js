//# editor/controls.js — the Workshop's Controls panel: every keyboard and mouse binding of the map editor or of Prop Studio, read
//# from the very tables they run from (EDKEYS / EDMOUSE in editor/editor-keys.js, PSKEYS / PSMOUSE in editor/prop-studio.js), so it
//# can't fall out of date. At the top: snapping, on or off and its size, which can be changed right there. The CONTROLS button,
//# ? or F1 shows and hides it; × or Esc closes it. It sits over the top right corner and leaves the map or picture usable.
let WKCTL = null;   // 'ed' (map editor) or 'ps' (Prop Studio) while the panel is open
const wkCtlIs = h => WKCTL == h;
const wkKbd = t => '<kbd>' + edEsc(t) + '</kbd>';
// sections → rows [keys html, what it does]
function wkCtlRows(host) {
  const S = new Map(), add = (sec, k, d) => { if (!S.has(sec)) S.set(sec, []); S.get(sec).push([k, d]) };
  if (host == 'ed') {
    const order = ['General', 'Snapping', 'Select & move', 'Points', 'Collision shape', 'Tools', 'Path tool', 'Paint & place', 'View'];
    for (const s of order) S.set(s, []);
    for (const b of edKeyList()) add(b.sec, b.keys.map(k => wkKbd(edKeyTxt(k))).join(' <i>or</i> '), edEsc(b.d));
    for (const b of EDMOUSE) add(b.sec, '<kbd class=wkm>' + edEsc(b.keys) + '</kbd>', edEsc(b.d));
  } else {
    for (const b of PSKEYS) add(b.sec, b.keys.map(k => wkKbd(edKeyTxt(k))).join(' <i>or</i> '), edEsc(b.d));
    for (const b of psMouseList()) add(b.sec, '<kbd class=wkm>' + edEsc(b.keys) + '</kbd>', edEsc(b.d));
  }
  return [...S].filter(([, R]) => R.length);
}
// the snapping line at the top
function wkCtlSnapHTML(host) {
  if (host == 'ps') return `<div class=wksn><b>Snapping</b><span>Whole pixels: a prop's picture is pixel art, so its ground box and lamps sit on its pixels. Arrows move them 1 px, Shift+arrows ${PSNUDGE} px.</span></div>`;
  const E = ED; if (!E) return '';
  return `<div class=wksn><b>Snapping</b><button onclick="edSnapToggle();wkCtlSync()" class="${E.snap ? 'on' : ''}" title="Shift+S">${E.snap ? 'ON' : 'OFF'}</button><label>size <select onchange="edSnapSize(this.value);wkCtlSync()" title=", and . change it">${EDSNAPS.map(v => `<option value=${v}${E.step == v ? ' selected' : ''}>${v} px</option>`).join('')}</select></label>
<span>${E.snap ? 'Things snap to ' + E.step + ' px; collision shapes and their points to ' + edShapeStep() + ' px.' : 'Off: things go exactly where you put them (to a tenth of a pixel, what a map file keeps).'} Hold Ctrl (⌘) while dragging to snap the other way.</span></div>`;
}
function wkCtlHTML(host) {
  const rows = wkCtlRows(host);
  return `<div class=wkh><b>${host == 'ps' ? 'PROP STUDIO' : 'MAP EDITOR'} · CONTROLS</b><button onclick="wkCtlClose()" title="Close (Esc)" aria-label="Close">×</button></div>${wkCtlSnapHTML(host)}
<div class=wkb>${rows.map(([sec, R]) => `<h5>${edEsc(sec)}</h5><table>${R.map(([k, d]) => `<tr><td>${k}</td><td>${d}</td></tr>`).join('')}</table>`).join('')}</div>
<div class=wkf>? or F1 shows and hides this list · Esc or × closes it · Ctrl also means ⌘ on a Mac</div>`;
}
function wkCtlRoot(host) { return host == 'ed' ? ED && ED.root : document.getElementById('ps') }
// where it goes: over the map area's top right corner (map editor), over the page (Prop Studio)
function wkCtlHost(host) { const R = wkCtlRoot(host); return R && host == 'ed' && R.querySelector && R.querySelector('#edc') || R }
function wkCtlOpen(host) {
  WKCTL = host; const R = wkCtlHost(host); if (!R) return;
  let el = R.querySelector && R.querySelector('#wkctl'); if (!el) { el = document.createElement('div'); el.id = 'wkctl'; el.className = 'wkctl'; try { el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Controls') } catch (e) {} if (R.appendChild) R.appendChild(el) }
  el.innerHTML = wkCtlHTML(host); wkCtlBtns();
}
function wkCtlClose() { const h = WKCTL; WKCTL = null; const R = h && wkCtlRoot(h), el = R && R.querySelector && R.querySelector('#wkctl'); if (el && el.remove) el.remove(); wkCtlBtns() }
function wkCtlToggle(host) { if (WKCTL == host) wkCtlClose(); else wkCtlOpen(host) }
// redraw it (snapping changed; Prop Studio redrew its page)
function wkCtlSync() { if (WKCTL) wkCtlOpen(WKCTL) }
// the CONTROLS buttons show whether the panel is open
function wkCtlBtns() { for (const h of ['ed', 'ps']) { const R = wkCtlRoot(h); if (!R || !R.querySelectorAll) continue; for (const b of R.querySelectorAll('[data-ctl]')) b.classList.toggle('on', WKCTL == h) } }
