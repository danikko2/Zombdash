//# editor/pixel/pe-ui.js — The shared pixel editor's screen: tools and colours on the left, the canvas in the middle, the live preview, direction compass and selection on the right, the frame timeline along the bottom; keyboard shortcuts, tips, dialogs, adjustable panels. Opened by a host (peOpen): the Sprite Editor and the Weapon Editor are hosts.
// ---------- pixel editor: the screen ----------
// host = {id, title, kind, doc: {w, h, frames, orig, strips, label}, back(), backLabel,
//         dirs: {E: strip, SE: …} for the eight-direction compass (leave out for a plain list of strips),
//         anims: [{n, fps, frames(D, strip) → [frame numbers]}], palName, preview(g, o) to draw the preview its own way,
//         buttons: [[label, action id, title, class]] extra header buttons, on(action id)}
const PEICO = {
  pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>', eraser: '<path d="M9 20h11"/><path d="M4.5 15.5l9-9 6 6-7.5 7.5H8z"/><path d="M9 11l6 6"/>',
  fill: '<path d="M5 13l7-8 7 8-6 6.5a1.4 1.4 0 0 1-2 0z"/><path d="M5 13h14"/><path d="M20 17.5c0 1-.7 1.7-1.5 1.7S17 18.500 17 17.500s1.500-3 1.500-3 1.500 2 1.500 3z"/>',
  replace: '<rect x="3" y="3" width="8" height="8" fill="currentColor" stroke="none"/><rect x="13.500" y="13.500" width="7" height="7"/><path d="M15 4h5v5M9 20H4v-5"/>',
  pick: '<path d="M12 8l4 4-8 8H4v-4z"/><path d="M14 6l1.500-1.500a2.100 2.100 0 0 1 3 0l1 1a2.100 2.100 0 0 1 0 3L18 10"/><path d="M13 5l6 6"/>',
  select: '<rect x="4" y="4" width="16" height="16" stroke-dasharray="3 2.500"/>', lasso: '<path d="M5 10.500C5 7 8 5 12 5s7 2 7 5.500S15.500 16 12 16c-2.500 0-4-.8-4-2s1-1.800 2.500-1.800 2 1.300 1.500 3-1.700 3-3.500 4" stroke-dasharray="3 2"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  undo: '<path d="M8 5L3 10l5 5"/><path d="M3 10h11a6 6 0 0 1 0 12h-3"/>', redo: '<path d="M16 5l5 5-5 5"/><path d="M21 10H10a6 6 0 0 0 0 12h3"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>', pause: '<path d="M8 5v14M16 5v14"/>', prev: '<path d="M7 5v14"/><path d="M19 5l-9 7 9 7z" fill="currentColor" stroke="none"/>', next: '<path d="M17 5v14"/><path d="M5 5l9 7-9 7z" fill="currentColor" stroke="none"/>', restart: '<path d="M4 4v6h6"/><path d="M4.500 10a8 8 0 1 1-.5 4"/>',
  beside: '<rect x="2.5" y="5" width="8.5" height="14" rx="1"/><rect x="13" y="5" width="8.5" height="14" rx="1" stroke-dasharray="2.500 2"/>',
  grid: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><rect x="3" y="3" width="18" height="18"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>', star: '<path d="M12 3l2.700 5.800 6.300.800-4.600 4.400 1.200 6.200L12 17.200 6.400 20.200l1.200-6.200L3 9.600l6.300-.800z"/>', arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>', back: '<path d="M20 12H5M11 6l-6 6 6 6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 1-1 1.700"/><path d="M12 17v.01"/>'
};
const peIc = (k, sz) => `<svg aria-hidden="true" width="${sz || 20}" height="${sz || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PEICO[k] || (PED && PED.host.tools && (PED.host.tools.find(t => t[0] == k) || [])[4]) || ''}</svg>`;
// the tools: [id, name, key, what it does in plain words]
const PETOOLS = [
  ['pencil', 'Pencil', 'B', 'Click or drag to draw with your colour, one pixel at a time. Hold Alt, or right-click, to pick a colour off the picture.'],
  ['eraser', 'Eraser', 'E', 'Click or drag to rub pixels out.'],
  ['pick', 'Eyedropper', 'I', 'Click any pixel to take its exact colour. You go straight back to drawing with it.'],
  ['fill', 'Fill', 'G', 'Click an area to fill every touching pixel of the same colour with your colour.'],
  ['replace', 'Swap colour', 'R', 'Click a colour on the picture: every pixel of that exact colour changes to your colour.'],
  ['move', 'Move', 'V', 'Drag to move the selection, or the whole drawing when nothing is selected. The arrow keys move it by exactly one pixel.'],
  ['select', 'Select box', 'M', 'Drag a box round some pixels (one click selects one pixel). Then drag it, or press the arrow keys to move it one pixel at a time.'],
  ['lasso', 'Select freehand', 'L', 'Draw round the part you want. Then drag it, or press the arrow keys to move it one pixel at a time.']];
// the tools on show: the shared ones, then any the host adds ([id, name, key, tip, icon path])
const peTools = E => E && E.host.tools ? PETOOLS.concat(E.host.tools) : PETOOLS;
const PEDIRS = [['NW', 'North-West', -135], ['N', 'North (back to the camera)', -90], ['NE', 'North-East', -45], ['W', 'West', 180], null, ['E', 'East', 0], ['SW', 'South-West', 135], ['S', 'South (facing the camera)', 90], ['SE', 'South-East', 45]];
const peEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function peUIPrefs() { let o = {}; try { o = JSON.parse(localStorage.getItem('zd_peui') || '{}') || {} } catch (e) {} return { l: Math.max(220, Math.min(420, +o.l || 288)), r: Math.max(240, Math.min(520, +o.r || 304)), b: Math.max(96, Math.min(260, +o.b || 132)), tips: o.tips !== false, grid: o.grid !== false, bs: !!o.bs, bsm: PEBSM.includes(o.bsm) ? o.bsm : 'next' } }
function peUISave() { const E = PED; if (!E) return; try { localStorage.setItem('zd_peui', JSON.stringify({ l: E.ui.l, r: E.ui.r, b: E.ui.b, tips: E.tips, grid: E.grid, bs: E.bs ? E.bs.on : 0, bsm: E.bs && PEBSM.includes(E.bs.src) ? E.bs.src : E.ui.bsm })) } catch (e) {} }

// documents whose unsaved work comes back without asking the next time they open (set when one editor hands over to another)
const PEKEEP = new Set();
// ----- open and close -----
async function peOpen(host) {
  if (PED) peClose(); const D = peDoc(Object.assign({ id: host.id, title: host.title, kind: host.kind }, host.doc)), ui = peUIPrefs();
  let got = { draft: null, rec: null }; try { got = await peDraftLoad(D.id) } catch (e) {}
  const nd = got.draft ? peDraftApply(D, got.draft) : 0;
  const E = PED = { D, host, tool: 'pencil', last: 'pencil', size: 1, esize: 1, zoom: 12, ox: 0, oy: 0, grid: ui.grid, tips: ui.tips, cmp: false, scope: 'frame', hover: null, drag: null, space: false, ui, onion: null,
    pv: { play: 1, t: 0, speed: 1, zoom: 3, view: 'mod', bg: 'check', lock: 1, si: 0, anim: 0 }, on: { prev: 0, next: 0, orig: 0, ap: 60, an: 60, ao: 60, tint: 1, front: 0 }, bs: { on: ui.bs ? 1 : 0, src: ui.bsm }, msg: nd ? 'Your saved draft is loaded (' + nd + ' frame' + (nd == 1 ? '' : 's') + ' changed from the original).' : '' };
  peMount(); peZoomFit(); pePvStart(E);
  const back = () => { peEdit(D, 'Recovered work', D.frames.map((_, i) => i), () => { for (let f = 0; f < D.frames.length; f++) D.frames[f].d.set(D.orig[f].d); peExtSet(D, D.ext0); if (got.draft) peDraftApply(D, got.draft); peDraftApply(D, got.rec) }); peUIHost(); peChanged2(1) };
  if (got.rec && (!got.draft || got.rec.t > got.draft.t) && got.rec.ch && (peDraftHas(got.rec) || nd) && PEKEEP.has(D.id)) { PEKEEP.delete(D.id); back(); E.msg = 'Your unsaved changes are back, as you left them.'; peTip(E.msg) }
  else if (got.rec && (!got.draft || got.rec.t > got.draft.t) && got.rec.ch && (peDraftHas(got.rec) || nd)) peAsk('Unsaved work found', '<p>The last time you worked on <b>' + peEsc(D.title) + '</b>, some changes were never saved.</p>', [['THROW THEM AWAY', '', () => { peRecClear(D.id) }], ['GET THEM BACK', 'go', () => { back(); peTip('Your unsaved changes are back. SAVE DRAFT keeps them.') }]]);
  return E;
}
function peClose() { const E = PED; if (!E) return; PED = null; try { cancelAnimationFrame(E.raf); cancelAnimationFrame(E.pvraf); clearInterval(E.ant); clearTimeout(E.rect); clearTimeout(E.palt) } catch (e) {} for (const k of ['keydown', 'keyup']) try { removeEventListener(k, peKey, true) } catch (e) {} try { removeEventListener('resize', peResize) } catch (e) {} const r = E.root; if (r) { if (r.remove) r.remove(); else if (r.parentNode) r.parentNode.removeChild(r) } }
// leave: unsaved work is asked about first
function peBack() {
  const E = PED; if (!E) return; if (E.D.fl) { peDrop(E.D); peChanged2(1) } const go = () => { const h = E.host; peClose(); if (h.back) h.back() };
  if (!peDirty(E.D)) return go();
  peAsk('Save your changes first?', '<p>You have changes to <b>' + peEsc(E.D.title) + '</b> that are not saved as a draft.</p><p class=pesm>A draft is kept on this device. It never changes the game until you apply it.</p>', [['STAY', ''], ['LEAVE WITHOUT SAVING', 'red', () => { peRecClear(E.D.id); go() }], ['SAVE DRAFT & LEAVE', 'go', () => peDoSave().then(go)]]);
}
async function peDoSave() { const E = PED; if (!E) return; clearTimeout(E.rect); try { const n = await peDraftSave(E.D); peUIHead(); peTip(n ? 'Draft saved on this device. The game itself is unchanged.' : 'Nothing differs from the original, so there is no draft to keep.') } catch (e) { peTip('Could not save the draft: ' + (e && e.message || e)) } }

// ----- the page -----
function peMount() {
  const E = PED, r = document.createElement('div'); r.id = 'pe'; r.tabIndex = -1; E.root = r;
  r.innerHTML = `<header class=peh id=peh></header>
<aside class=pel id=pel><section><span class=pek>TOOLS</span><div class=petl id=petl></div><div class=peop id=peop></div></section>
<section><span class=pek>COLOUR</span><div class=pecc><div class=pecw><canvas id=pewh width=176 height=176></canvas></div><div class=pecs><button class=pesw id=pesw1 data-a=noop title="The colour you are drawing with"></button><button class=pesw id=pesw0 data-a=swap title="The colour you used before. Click (or press X) to switch back to it"></button><small>X switches</small></div></div>
<div class=pesl id=pesl></div></section>
<section id=pepl></section></aside>
<div class=pesp data-s=l title="Drag to resize"></div>
<main class=pem id=pem><div class=pecr><div class=pecv><canvas id=pecv></canvas></div><div class="pecv pebs" id=pebs><div class=pebsc><canvas id=pebc></canvas></div><div class=pebh id=pebh></div></div></div>
<div class=pezb><button data-a=zout title="Zoom out (−)">−</button><b id=pezm></b><button data-a=zin title="Zoom in (+). The mouse wheel zooms too">+</button><button data-a=zfit title="Show the whole frame (0)">${peIc('fit', 16)}</button><button data-a=grid id=pegr title="Show or hide the pixel grid (')">${peIc('grid', 16)}</button><button id=pecm data-hold=cmp title="Hold to see the original (or hold C)">${peIc('eye', 16)}<span>ORIGINAL</span></button><button id=pebsb data-a=bs title="Side by side: another frame beside this one, to compare and pick colours from (S)">${peIc('beside', 16)}<span>SIDE BY SIDE</span></button></div>
<div class=pest id=pest><span id=pexy></span><span id=petip></span></div></main>
<div class=pesp data-s=r title="Drag to resize"></div>
<aside class=per id=per><section class=pepvs><span class=pek>LIVE PREVIEW</span><div class=pepv><canvas id=pepc></canvas></div><div id=pepx></div></section>
<div class=pers><section id=pedr></section><section id=peon></section><div id=pehs></div><section id=pese></section><section id=pefr></section></div></aside>
<div class="pesp pesb" data-s=b title="Drag to resize"></div>
<footer class=pet id=pet></footer>`;
  document.body.appendChild(r); if (E.bs && E.bs.on) r.classList.add('bson'); E.cv = r.querySelector('#pecv'); E.g = E.cv.getContext('2d'); E.bcv = r.querySelector('#pebc'); E.bg = E.bcv.getContext('2d'); E.pcv = r.querySelector('#pepc'); peVars();
  r.addEventListener('click', peClick); r.addEventListener('input', peInput); r.addEventListener('change', peInput); r.addEventListener('contextmenu', e => { const t = e.target.closest && e.target.closest('[data-fav]'); if (t) { peFavDel(peParse(t.dataset.c)); peUIPal() } e.preventDefault() });
  r.addEventListener('pointerdown', peHoldDown); r.addEventListener('pointerup', peHoldUp); r.addEventListener('pointercancel', peHoldUp);
  const cv = E.cv; cv.addEventListener('pointerdown', peDown); cv.addEventListener('pointermove', peMove); cv.addEventListener('pointerup', peUp); cv.addEventListener('pointercancel', peUp); cv.addEventListener('pointerleave', () => { if (PED === E) { E.hover = null; peUIStat(); peRedraw() } }); cv.addEventListener('wheel', peWheel, { passive: false });
  const bc = E.bcv; bc.addEventListener('pointerdown', peBsDown); bc.addEventListener('pointermove', peBsMove); bc.addEventListener('pointerup', peBsUp); bc.addEventListener('pointercancel', peBsUp); bc.addEventListener('pointerleave', peBsLeave); bc.addEventListener('wheel', peBsWheel, { passive: false });
  const wh = r.querySelector('#pewh'); wh.addEventListener('pointerdown', peWheelDown); wh.addEventListener('pointermove', peWheelMove); wh.addEventListener('pointerup', e => { E.whd = null }); wh.addEventListener('pointercancel', () => { E.whd = null });
  for (const s of r.querySelectorAll('.pesp')) s.addEventListener('pointerdown', peSplit);
  for (const k of ['keydown', 'keyup']) addEventListener(k, peKey, true); addEventListener('resize', peResize);
  peUIHead(); peUITools(); peUIColorBuild(); peUIColor(); peUIPal(); peUIPrev(); peUIDir(); peUIOnion(); peUIHost(); peUISel(); peUIFrame(); peUITime(); peUIBeside(); peUIStat(); peTip(E.msg || ''); peFocus();
}
function peVars() { const E = PED, s = E.root.style; s.setProperty('--pl', E.ui.l + 'px'); s.setProperty('--pr', E.ui.r + 'px'); s.setProperty('--pb', E.ui.b + 'px') }
function peResize() { if (PED && !PED.away) { peClampPan(); peRedraw(); PED.pv.sig = '' } }
function peFocus() { const E = PED, a = document.activeElement; if (a && E.root.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) { try { a.blur() } catch (e) {} } try { E.root.focus({ preventScroll: true }) } catch (e) {} }
// drag a divider to make a panel wider, narrower, taller or shorter
function peSplit(e) {
  const E = PED, k = e.currentTarget.dataset.s, x0 = e.clientX, y0 = e.clientY, v0 = E.ui[k], el = e.currentTarget; try { el.setPointerCapture(e.pointerId) } catch (x) {} e.preventDefault();
  const mv = ev => { const v = k == 'l' ? v0 + ev.clientX - x0 : k == 'r' ? v0 - (ev.clientX - x0) : v0 - (ev.clientY - y0); E.ui[k] = Math.round(Math.max(k == 'b' ? 96 : k == 'l' ? 220 : 240, Math.min(k == 'b' ? 260 : k == 'l' ? 420 : 520, v))); peVars(); peRedraw(); E.pv.sig = '' }, up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); peUISave(); peClampPan(); peRedraw() };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
}

// ----- the pieces of the page -----
function peUIHead() {
  const E = PED, D = E.D, el = E.root.querySelector('#peh'), dirty = peDirty(D) || !!D.fl, u = D.undo[D.undo.length - 1], rd = D.redo[D.redo.length - 1];
  el.innerHTML = `<button data-a=back title="Back to ${peEsc(E.host.backLabel || 'the Workshop')}">${peIc('back', 18)}${peEsc((E.host.backLabel || 'Workshop').toUpperCase())}</button><div class=pett><b>${peEsc(D.title)}</b><small>${peEsc(E.host.kind || 'PIXEL EDITOR')}</small></div>
<span class="pedt${dirty ? ' un' : ''}">${dirty ? '● Unsaved changes' : D.mark || peExtChanged(D) || peChanged(D, D.frames.map((_, i) => i)) ? '✓ Draft saved' : '✓ Same as the original'}</span><span class=pegw></span>
<button data-a=undo title="Undo${u ? ': ' + peEsc(u.n) : ''} (Ctrl+Z)"${u || D.fl ? '' : ' disabled'}>${peIc('undo', 18)}UNDO</button><button data-a=redo title="Redo${rd ? ': ' + peEsc(rd.n) : ''} (Ctrl+Y)"${rd ? '' : ' disabled'}>${peIc('redo', 18)}REDO</button>
<button class=go data-a=save title="Keep your changes as a draft on this device (Ctrl+S). The game itself is not changed">SAVE DRAFT</button>${(E.host.buttons || []).map(([t, a, tip, cls]) => `<button class="${cls || ''}" data-a="host:${a}" title="${peEsc(tip || '')}">${peEsc(t)}</button>`).join('')}
<button data-a=tips class="${E.tips ? 'on' : ''}" title="Show or hide the tips under the canvas">TIPS</button><button data-a=help title="Keyboard shortcuts">${peIc('help', 18)}</button>`;
}
function peUITools() {
  const E = PED, el = E.root.querySelector('#petl');
  el.innerHTML = peTools(E).map(([id, n, k, tip]) => `<button data-a=tool data-t=${id} class="${E.tool == id ? 'on' : ''}" title="${peEsc(n + ' (' + k + '). ' + tip)}">${peIc(id, 26)}<span>${n}</span><kbd>${k}</kbd></button>`).join(''); peUIOpts();
}
function peUIOpts() {
  const E = PED, el = E.root.querySelector('#peop'), t = E.tool; let h = '';
  if (t == 'pencil' || t == 'eraser') { const v = t == 'pencil' ? E.size : E.esize; h = `<label>Size</label><div class=pestp><button data-a=size data-d=-1 title="Smaller ([)"${v <= 1 ? ' disabled' : ''}>−</button><input type=number min=1 max=32 step=1 value=${v} data-i=size title="Brush size in pixels. 1 is a single pixel"><button data-a=size data-d=1 title="Bigger (])">+</button><small>${v == 1 ? 'one pixel' : v + ' × ' + v + ' pixels'}</small></div>` }
  else if (t == 'replace') h = `<label>Where</label><div class=peseg>${[['frame', 'This frame'], ['strip', E.host.dirs ? 'This direction' : 'These frames'], ['all', 'Everything']].map(([k, n]) => `<button data-a=scope data-k=${k} class="${E.scope == k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  else if (t == 'select' || t == 'lasso') h = `<small class=pehn>Shift adds to the selection. Alt takes away from it.</small>`;
  el.innerHTML = h;
}
function peUIColorBuild() {
  const E = PED, el = E.root.querySelector('#pesl'), row = (k, n, mx, tip) => `<label title="${tip}">${n}</label><input type=range min=0 max=${mx} step=1 data-i=${k} title="${tip}"><input type=number min=0 max=${mx} step=1 data-i=${k}n title="${tip}">`;
  el.innerHTML = `<div class=pesr>${row('sat', 'Saturation', 100, 'How strong the colour is (0 is grey)')}${row('val', 'Brightness', 100, 'How light the colour is (0 is black)')}${row('alp', 'Opacity', 100, '100 is solid; lower lets what is behind show through')}</div>
<div class=pehx><label title="Type or paste a colour, for example #76462B">HEX</label><input class=pehxw type=text data-i=hex maxlength=9 spellcheck=false autocomplete=off title="Type or paste a colour, for example #76462B"><label title="Red, 0 to 255">R</label><input type=number min=0 max=255 data-i=cr><label title="Green, 0 to 255">G</label><input type=number min=0 max=255 data-i=cg><label title="Blue, 0 to 255">B</label><input type=number min=0 max=255 data-i=cb></div>`;
}
// show the chosen colour everywhere (fields being typed in are left alone)
function peUIColor() {
  const E = PED; if (!E) return; const r = E.root, c = PEC.c, [h, s, v] = PEC.hsv, ae = document.activeElement, set = (q, val) => { const el = r.querySelector(q); if (el && el !== ae) el.value = val };
  const s1 = r.querySelector('#pesw1'), s0 = r.querySelector('#pesw0'); s1.style.setProperty('--c', peCss(c)); s0.style.setProperty('--c', peCss(PEC.prev)); s1.title = 'The colour you are drawing with: ' + peHex(c) + (c[3] < 255 ? ' at ' + Math.round(c[3] / 2.55) + '% opacity' : '');
  set('[data-i=sat]', Math.round(s * 100)); set('[data-i=satn]', Math.round(s * 100)); set('[data-i=val]', Math.round(v * 100)); set('[data-i=valn]', Math.round(v * 100)); set('[data-i=alp]', Math.round(c[3] / 2.55)); set('[data-i=alpn]', Math.round(c[3] / 2.55));
  set('[data-i=hex]', peHex(c)); set('[data-i=cr]', c[0]); set('[data-i=cg]', c[1]); set('[data-i=cb]', c[2]); peWheelDraw();
  for (const b of r.querySelectorAll('.pecl')) b.classList.toggle('on', b.dataset.c == peHex(c));
}
// the colour wheel: a ring of hues round a square of saturation (left to right) and brightness (bottom to top)
const PEWH = { R: 86, r0: 68, q: 46 };
function peWheelDraw() {
  const E = PED, cv = E.root.querySelector('#pewh'); if (!cv || !cv.getContext) return; const d = peDpr(), S_ = 176; if (cv.width != S_ * d) { cv.width = cv.height = S_ * d } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S_, S_); const C = S_ / 2, [h, s, v] = PEC.hsv;
  if (g.createConicGradient) { const cg = g.createConicGradient(0, C, C); for (let i = 0; i <= 12; i++) cg.addColorStop(i / 12, `hsl(${i * 30},100%,50%)`); g.fillStyle = cg } else g.fillStyle = '#888';
  g.beginPath(); g.arc(C, C, PEWH.R, 0, 7); g.arc(C, C, PEWH.r0, 0, 7, true); g.fill('evenodd');
  const q = PEWH.q, x0 = C - q, y0 = C - q, w = q * 2, hc = peHSV2RGB(h, 1, 1); g.fillStyle = `rgb(${hc})`; g.fillRect(x0, y0, w, w);
  let gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x0, y0, w, w);
  gr = g.createLinearGradient(0, y0, 0, y0 + w); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(x0, y0, w, w);
  const ring = (x, y, rr) => { g.beginPath(); g.arc(x, y, rr, 0, 7); g.lineWidth = 3; g.strokeStyle = '#0A0E0C'; g.stroke(); g.lineWidth = 1.500; g.strokeStyle = '#fff'; g.stroke() };
  const a = h * Math.PI / 180, rm = (PEWH.R + PEWH.r0) / 2; ring(C + Math.cos(a) * rm, C + Math.sin(a) * rm, 7); ring(x0 + s * w, y0 + (1 - v) * w, 6);
}
function peWheelAt(e, part) { const cv = e.currentTarget, r = cv.getBoundingClientRect(), k = 176 / r.width, x = (e.clientX - r.left) * k - 88, y = (e.clientY - r.top) * k - 88, d = Math.hypot(x, y), q = PEWH.q; if (!part) part = d >= PEWH.r0 - 4 ? 'hue' : Math.abs(x) <= q + 4 && Math.abs(y) <= q + 4 ? 'sv' : ''; if (part == 'hue') peSetHSV((Math.atan2(y, x) * 180 / Math.PI + 360) % 360, PEC.hsv[1], PEC.hsv[2]); if (part == 'sv') peSetHSV(PEC.hsv[0], (x + q) / (q * 2), 1 - (y + q) / (q * 2)); return part }
function peWheelDown(e) { const E = PED; E.whd = peWheelAt(e); if (E.whd) { try { e.currentTarget.setPointerCapture(e.pointerId) } catch (x) {} peUIColor(); peRedraw() } e.preventDefault() }
function peWheelMove(e) { const E = PED; if (E && E.whd) { peWheelAt(e, E.whd); peUIColor(); peRedraw() } }
const peSwatch = (c, extra, tip) => `<button class=pecl data-a=col data-c="${peHex(c)}" ${extra || ''} style="--c:${peCss(c)}" title="${peHex(c)}${c[3] < 255 ? ' · ' + Math.round(c[3] / 2.55) + '% opacity' : ''}${tip || ''}"></button>`;
function peUIPal() {
  const E = PED, D = E.D, el = E.root.querySelector('#pepl'), all = E.palWhole ? pePalette(D.frames) : pePalette([peFrame(D)]); E.palv = D.ver; E.palf = D.fi;
  // the colours used by the most pixels come first in line for a place; they are then laid out by hue so similar ones sit together
  const N = E.palAll ? 360 : 48, top = all.length > N ? pePalSort(all.slice().sort((a, b) => b[4] - a[4]).slice(0, N)) : all, F = peFavs(); E.pal = all;
  el.innerHTML = `<span class=pek>${peEsc(E.host.palName || 'COLOURS IN THIS PICTURE')}</span><div class=pecg><div class=peseg><button data-a=palw data-k=0 class="${E.palWhole ? '' : 'on'}" title="The colours used in the frame you are editing">This frame · ${E.palWhole ? '' : all.length}</button><button data-a=palw data-k=1 class="${E.palWhole ? 'on' : ''}" title="The colours used anywhere in it">All frames${E.palWhole ? ' · ' + all.length : ''}</button></div>${top.map(c => peSwatch(c, '', ' · used by ' + c[4] + ' pixel' + (c[4] == 1 ? '' : 's'))).join('')}</div>${all.length > 48 ? `<button class=pelk data-a=palall>${E.palAll ? 'Show only the 48 most used' : 'Show more (' + Math.min(360, all.length) + ' of ' + all.length + ')'}</button>` : ''}
<span class=pek>RECENT</span><div class=pecg>${PEC.recent.map(c => peSwatch(c)).join('') || '<small class=pehn>Colours you draw with appear here.</small>'}</div>
<span class=pek>FAVOURITES</span><div class=pecg>${F.map(c => peSwatch(c, 'data-fav=1', ' · right-click to remove')).join('')}<button class=pead data-a=fav title="Keep the colour you are drawing with as a favourite">${peIc('star', 14)}ADD</button></div>`;
  for (const b of el.querySelectorAll('.pecl')) b.classList.toggle('on', b.dataset.c == peHex(PEC.c));
}
function peUIPrev() {
  const E = PED, pv = E.pv, el = E.root.querySelector('#pepx'), A = pePvAnims(E);
  el.innerHTML = `<div class=pepb><button data-a=pvrs title="Start the animation again from its first frame">${peIc('restart', 16)}</button><button data-a=pvpr title="Previous frame">${peIc('prev', 16)}</button><button data-a=pvpl class="pepl${pv.play ? ' on' : ''}" title="Play or pause (P)">${peIc(pv.play ? 'pause' : 'play', 18)}</button><button data-a=pvnx title="Next frame">${peIc('next', 16)}</button><span class=pegw></span><button data-a=pvzo title="Smaller">−</button><b title="How big the preview is drawn. 1× is the size in the game">${pv.zoom}×</b><button data-a=pvzi title="Bigger">+</button></div>
${A.length > 1 ? `<div class="peseg pean">${A.map((a, i) => `<button data-a=pvan data-k=${i} class="${pv.anim == i ? 'on' : ''}">${peEsc(a.n)}</button>`).join('')}</div>` : ''}
<div class=pesr><label title="How fast the animation plays">Speed</label><input type=range min=5 max=200 step=5 value=${Math.round(pv.speed * 100)} data-i=pvsp><b id=pepsv>${Math.round(pv.speed * 100)}%</b></div>
<div class=peseg><button data-a=pvs data-k=1 class="${pv.speed == 1 ? 'on' : ''}" title="The speed it plays at in the game">Game speed</button><button data-a=pvs data-k=.25 class="${pv.speed == .25 ? 'on' : ''}" title="Quarter speed, to study the movement">Slow motion</button><button data-a=pvz1 class="${pv.zoom == 1 ? 'on' : ''}" title="The size it is in the game">Game size</button></div>
<div class=peseg>${[['mod', 'Edited'], ['orig', 'Original'], ['both', 'Side by side']].map(([k, n]) => `<button data-a=pvv data-k=${k} class="${pv.view == k ? 'on' : ''}">${n}</button>`).join('')}</div>
<div class=pebg><label>Background</label>${PEBG.map(([k, n]) => `<button data-a=pvbg data-k="${k}" class="pebb pebb-${k[0] == '#' ? 'c' : k}${pv.bg == k ? ' on' : ''}" style="${k[0] == '#' ? '--c:' + k : ''}" title="${n}"></button>`).join('')}<input type=color data-i=pvbc value="${pv.bg[0] == '#' ? pv.bg : '#3a5f8a'}" title="Any other background colour"></div>${E.host.pvControls ? E.host.pvControls(E) : ''}`;
}
// ----- see-through neighbouring frames (onion skin) -----
// which frame comes before / after this one in its animation (a host can say: a character's walk wraps round on itself)
function peNeighbour(E, dir) { const D = E.D; if (E.host.neighbour) return E.host.neighbour(D, D.fi, dir); const L = D.strips[D.si].f, i = L.indexOf(D.fi); return i < 0 || L.length < 2 ? -1 : L[(i + dir + L.length) % L.length] }
function peOnion(E) {
  const o = E.on, D = E.D; if (!o || !(o.prev || o.next || o.orig)) return []; const key = [D.ver, D.fi, o.prev, o.next, o.orig, o.tint].join(); if (E.onk === key && E.onl) { E.onl.forEach(q => q.a = o[q.k] / 100); return E.onl }
  const L = [], add = (b, k, c) => { if (b) L.push({ b: o.tint && c ? peTintBuf(b, c, .55) : b, k, a: o[k] / 100 }) }, pf = peNeighbour(E, -1), nf = peNeighbour(E, 1);
  if (o.orig) add(D.orig[D.fi], 'ao', null); if (o.prev && pf >= 0) add(D.frames[pf], 'ap', [255, 70, 70]); if (o.next && nf >= 0) add(D.frames[nf], 'an', [70, 150, 255]);
  E.onk = key; E.onl = L; return L;
}
function peUIOnion() {
  const E = PED, el = E.root.querySelector('#peon'), o = E.on, pf = peNeighbour(E, -1), nf = peNeighbour(E, 1), D = E.D;
  const row = (k, ak, n, tip, col) => `<button data-a=onion data-k=${k} class="${o[k] ? 'on' : ''}" title="${tip}">${col ? `<i class=peod style="--c:${col}"></i>` : ''}${n}</button><input type=range min=10 max=90 step=5 value=${o[ak]} data-i=on_${ak} title="How strongly it shows"${o[k] ? '' : ' disabled'}>`;
  const one = D.frames.length < 2;
  el.innerHTML = one ? `<span class=pek>SEE THE ORIGINAL THROUGH IT</span><div class=peog>${row('orig', 'ao', 'Original', 'Show the picture as it was before your changes, faintly behind it', '')}</div><label class=pechk title="Normally it sits behind the picture, showing where it sticks out. Tick to lay it over instead"><input type=checkbox data-i=on_front${o.front ? ' checked' : ''}>Lay it over the picture</label>` : `<span class=pek>SEE-THROUGH FRAMES</span><div class=peog>${row('prev', 'ap', 'Previous', 'Show the frame before this one faintly over the picture' + (pf >= 0 ? ' (' + peEsc(D.label(pf)) + ')' : ''), o.tint ? '#ff4646' : '')}${row('next', 'an', 'Next', 'Show the frame after this one faintly over the picture' + (nf >= 0 ? ' (' + peEsc(D.label(nf)) + ')' : ''), o.tint ? '#4696ff' : '')}${row('orig', 'ao', 'Original', 'Show this frame as it was before your changes, faintly over the picture', '')}</div>
<label class=pechk title="Colour the previous frame red and the next one blue so they are easy to tell apart"><input type=checkbox data-i=on_tint${o.tint ? ' checked' : ''}>Tint them (previous red, next blue)</label><label class=pechk title="Normally they sit behind the picture, showing where they stick out. Tick to lay them over it instead"><input type=checkbox data-i=on_front${o.front ? ' checked' : ''}>Lay them over the picture</label>`;
}
// the host's own panels (the Sprite Editor: the reference character)
function peUIHost() { const E = PED; if (!E || !E.root) return; const el = E.root.querySelector('#pehs'); if (el) el.innerHTML = E.host.panels ? E.host.panels(E) : '' }
// the eight-direction compass (or a plain list when the host's frames aren't directions)
function peUIDir() {
  const E = PED, D = E.D, el = E.root.querySelector('#pedr'), dirs = E.host.dirs, pv = E.pv;
  if (!dirs) { el.innerHTML = D.strips.length > 1 ? `<span class=pek>FRAMES</span><div class=peseg>${D.strips.map((s, i) => `<button data-a=dir data-k=${i} class="${D.si == i ? 'on' : ''}">${peEsc(s.n)}</button>`).join('')}</div>` : ''; return }
  const cell = q => { if (!q) return `<button class="pedl${pv.lock ? ' on' : ''}" data-a=pvlock title="${pv.lock ? 'The preview shows the direction you are editing. Click to choose the preview\'s direction separately' : 'The preview has its own direction. Click to make it follow the one you are editing'}">${peIc(pv.lock ? 'lock' : 'unlock', 16)}</button>`; const [k, n, a] = q, si = dirs[k]; return `<button data-a=dir data-k=${si} class="pedb${D.si == si ? ' on' : ''}${!pv.lock && pv.si == si ? ' pv' : ''}" title="${n}${!pv.lock ? ' · Shift+click sets the preview to it' : ''}"><i style="transform:rotate(${a}deg)">${peIc('arrow', 16)}</i><span>${k}</span></button>` };
  el.innerHTML = `<span class=pek>DIRECTION · ${peEsc(D.strips[D.si].n.toUpperCase())}</span><div class=pedc><div class=pedg>${PEDIRS.map(cell).join('')}</div><small class=pehn>${pv.lock ? 'The preview follows this direction. The lock in the middle lets it show another.' : 'Preview shows <b>' + peEsc(D.strips[pv.si].n) + '</b>. Shift+click a direction to change it.'}</small></div>`;
}
function peUISel() {
  const E = PED, D = E.D, el = E.root.querySelector('#pese'), F = D.fl, S_ = D.sel, has = !!(F || S_), ae = document.activeElement; if (ae && el.contains(ae) && ae.tagName == 'INPUT') { for (const [k, v] of peSelNums(D)) { const i = el.querySelector('[data-i=' + k + ']'); if (i && i !== ae) i.value = v } return }
  const nums = peSelNums(D), num = (k, n, tip) => `<label title="${tip}">${n}</label><input type=number step=1 data-i=${k} value="${nums.find(q => q[0] == k)[1]}" title="${tip}">`;
  el.innerHTML = `<span class=pek>SELECTION${F ? ' · BEING MOVED' : S_ ? ' · ' + S_.n + ' PIXEL' + (S_.n == 1 ? '' : 'S') : ''}</span>
<div class=pebt><button data-a=selall title="Select the whole frame (Ctrl+A)">ALL</button><button data-a=desel title="Clear the selection (Esc)"${has ? '' : ' disabled'}>NONE</button><button data-a=copy title="Copy (Ctrl+C)">COPY</button><button data-a=cut title="Cut (Ctrl+X)">CUT</button><button data-a=paste title="Paste (Ctrl+V): it lands where it was copied from, so a part lines up from frame to frame"${PECLIP ? '' : ' disabled'}>PASTE</button><button data-a=del title="Rub out what is selected (Delete)">DELETE</button></div>
<div class=pebt><button data-a=fliph title="Flip left to right">FLIP ↔</button><button data-a=flipv title="Flip top to bottom">FLIP ↕</button><button data-a=rotl title="Quarter turn to the left">⟲ 90°</button><button data-a=rotr title="Quarter turn to the right">⟳ 90°</button></div>
${F ? '<div class=pebt><button class=go data-a=drop title="Put it down here (Enter)">PUT DOWN</button><button data-a=cancel title="Put it back where it was (Esc)">PUT BACK</button></div>' : ''}
<details class=pead2${E.adv ? ' open' : ''}><summary data-a=adv>Exact numbers and more</summary><div class=penm>${num('sx', 'X', 'Left edge, in pixels from the left of the frame')}${num('sy', 'Y', 'Top edge, in pixels from the top of the frame')}${num('sw', 'Wide', 'Width in pixels. Changing it stretches or squeezes the selection')}${num('sh', 'Tall', 'Height in pixels')}${num('sr', 'Turn °', 'Turn by any number of degrees, one degree at a time if you like')}</div>
<div class=pebt><button data-a=outline title="Draw a one-pixel outline in your colour round the drawing (or round the selected part)">OUTLINE</button><button data-a=revsel title="Put the selected pixels back to the original"${S_ && !F ? '' : ' disabled'}>REVERT SELECTION</button></div></details>
<small class=pehn>${has ? 'Arrow keys move it by exactly one pixel.' : 'Nothing selected: these work on the whole frame.'}</small>`;
}
function peSelNums(D) { const F = D.fl, S_ = D.sel; return F ? [['sx', F.x], ['sy', F.y], ['sw', F.w], ['sh', F.h], ['sr', F.rot]] : S_ ? [['sx', S_.x0], ['sy', S_.y0], ['sw', S_.x1 - S_.x0 + 1], ['sh', S_.y1 - S_.y0 + 1], ['sr', 0]] : [['sx', 0], ['sy', 0], ['sw', D.w], ['sh', D.h], ['sr', 0]] }
function peUIFrame() {
  const E = PED, D = E.D, el = E.root.querySelector('#pefr'), n1 = peChanged(D, [D.fi]), nA = peChanged(D, D.frames.map((_, i) => i));
  el.innerHTML = `<span class=pek>COMPARED WITH THE ORIGINAL</span><small class=pehn>This frame: <b>${n1}</b> pixel${n1 == 1 ? '' : 's'} changed · everything: <b>${nA}</b></small>
<div class=pebt><button data-a=revf title="Put this one frame back to the original"${n1 ? '' : ' disabled'}>REVERT FRAME</button><button data-a=reva title="Put everything back to the original"${nA || peExtChanged(D) ? '' : ' disabled'}>RESTORE ORIGINAL</button></div>`;
}
function peUITime() {
  const E = PED, D = E.D, el = E.root.querySelector('#pet'), S_ = D.strips[D.si];
  if (D.frames.length < 2) { el.innerHTML = `<div class=petb><span class=pek>${peEsc(S_.n.toUpperCase() || 'PICTURE')}</span><small class=pehn>${D.w} × ${D.h} px canvas. The picture can be anywhere on it; only its pixels are used.</small></div><div class=pets>${S_.f.map(f => `<button class="petf on" data-a=frame data-f=${f}><canvas data-th=${f} style="--ar:${(D.w / D.h).toFixed(4)}"></canvas></button>`).join('')}</div>`; E.thv = ''; E.pv.fr = -1; if (E.root.querySelector('#peon')) peUIOnion(); peUIBeside(); return }
  el.innerHTML = `<div class=petb><span class=pek>${peEsc(S_.n.toUpperCase() || 'FRAMES')}</span><button data-a=fprev title="Previous frame (,)">${peIc('prev', 14)}</button><button data-a=fnext title="Next frame (.)">${peIc('next', 14)}</button><span class=pegw></span><button data-a=fcopy title="Copy this whole frame">COPY</button><button data-a=fpaste title="Replace this frame with the copied one"${E.fclip ? '' : ' disabled'}>PASTE</button><button data-a=fmirror title="Replace this frame with the copied one, flipped left to right"${E.fclip ? '' : ' disabled'}>PASTE FLIPPED</button><button data-a=fswapl title="Swap this frame with the one before it (reorder)">◀ SWAP</button><button data-a=fswapr title="Swap this frame with the one after it (reorder)">SWAP ▶</button>${D.strips.length > 1 ? `<button data-a=fto title="Copy this frame, or every frame shown here, onto other ${E.host.dirs ? 'directions' : 'rows'}">COPY TO…</button>` : ''}</div>
<div class=pets>${S_.f.map(f => `<button class="petf${f == D.fi ? ' on' : ''}" data-a=frame data-f=${f} title="${peEsc(D.label(f))}"><canvas data-th=${f} style="--ar:${(D.w / D.h).toFixed(4)}"></canvas><span>${peEsc(D.label(f))}</span></button>`).join('')}</div>`;
  E.thv = ''; E.pv.fr = -1; if (E.root.querySelector('#peon')) peUIOnion(); peUIBeside(); try { const on = el.querySelector('.petf.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }) } catch (e) {}
}
function peUIStat(p) {
  const E = PED; if (!E || !E.root) return; const r = E.root, D = E.D; r.querySelector('#pezm').textContent = E.zoom + '×'; r.querySelector('#pegr').classList.toggle('on', E.grid); r.querySelector('#pecm').classList.toggle('on', E.cmp);
  p = p || E.hover; let t = ''; if (p && p.x >= 0 && p.y >= 0 && p.x < D.w && p.y < D.h) { const c = peGet(peFrame(D), p.x, p.y); t = `x ${p.x} · y ${p.y} · ${c[3] ? `<i style="--c:${peCss(c)}"></i>${peHex(c)}${c[3] < 255 ? ' ' + Math.round(c[3] / 2.55) + '%' : ''}` : 'empty'}` }
  const G = E.drag; if (G && G.k == 'rect') t += ` · ${Math.abs(G.q.x - G.p.x) + 1} × ${Math.abs(G.q.y - G.p.y) + 1}`; r.querySelector('#pexy').innerHTML = t || `${D.w} × ${D.h} pixels`;
}
// the line of help under the canvas: a message for a moment, then the current tool's tip (when tips are on)
function peTip(t) { const E = PED; if (!E || !E.root) return; const el = E.root.querySelector('#petip'); if (!el) return; const tool = peTools(E).find(q => q[0] == E.tool); el.textContent = t || (E.tips && tool ? tool[1] + ': ' + tool[3] : ''); el.classList.toggle('msg', !!t); clearTimeout(E.tipt); if (t) E.tipt = setTimeout(() => { if (PED === E) peTip('') }, 6000) }
function peTool(t, quiet) { const E = PED; if (!peTools(E).some(q => q[0] == t)) return; if (E.tool != t && E.tool != 'pick') E.last = E.tool; if (E.D.fl && PEDRAW.includes(t)) { peDrop(E.D); peChanged2(1) } E.tool = t; peUITools(); if (!quiet) peTip(''); peRedraw() }
// after a change to the picture: fin is set when the change is complete (a stroke ended, a button was pressed)
function peChanged2(fin) {
  const E = PED; if (!E) return; peRedraw(); if (!fin) { peUISelLive(); return }
  peUIHead(); peUISel(); peUIFrame(); clearTimeout(E.palt); E.palt = setTimeout(() => { if (PED === E && (E.palv !== E.D.ver || E.palf !== E.D.fi)) peUIPal() }, 350); if (PEC.recent.length != E.recn || (PEC.recent[0] && peHex(PEC.recent[0]) != E.rec0)) { E.recn = PEC.recent.length; E.rec0 = PEC.recent[0] && peHex(PEC.recent[0]); clearTimeout(E.palt); E.palt = setTimeout(() => { if (PED === E) peUIPal() }, 350) }
  clearTimeout(E.rect); E.rect = setTimeout(() => { if (PED === E) peRecWrite(E.D) }, 900);
}
function peUISelLive() { const E = PED, el = E.root.querySelector('#pese'); if (!el || !E.D.fl) return; for (const [k, v] of peSelNums(E.D)) { const i = el.querySelector('[data-i=' + k + ']'); if (i && i !== document.activeElement) i.value = v } }
function peGoFrame(f) { const E = PED, D = E.D; if (f == D.fi || !D.frames[f]) return; if (D.fl) peDrop(D); D.sel = null; D.fi = f; const si = D.strips.findIndex(s => s.f.includes(f)); if (si >= 0 && !D.strips[D.si].f.includes(f)) D.si = si; peUITime(); peUIDir(); peChanged2(1) }
function peStepFrame(d) { const D = PED.D, L = D.strips[D.si].f, i = L.indexOf(D.fi); peGoFrame(L[((i < 0 ? 0 : i) + d + L.length) % L.length]) }
// go to another direction (strip), staying on the same frame of the animation
function peGoStrip(si) { const E = PED, D = E.D; if (!D.strips[si] || si == D.si) return; if (D.fl) peDrop(D); const i = Math.max(0, D.strips[D.si].f.indexOf(D.fi)); D.sel = null; D.si = si; D.fi = D.strips[si].f[Math.min(i, D.strips[si].f.length - 1)]; peUITime(); peUIDir(); peChanged2(1); peTip('') }
function peStepStrip(d) { const E = PED, D = E.D; if (!E.host.dirs) return peGoStrip((D.si + d + D.strips.length) % D.strips.length); const ring = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'].map(k => E.host.dirs[k]), i = Math.max(0, ring.indexOf(D.si)); peGoStrip(ring[(i + d + 8) % 8]) }
// make sure there is something being moved (lifting the selection, or the whole drawing), then do f to it
function peWithFloat(name, f) { const E = PED, D = E.D; const F = peLift(D, name); if (!F) { peTip('This frame is empty.'); return } peFloatName(D, name); f(F); peChanged2(1) }
function peNudge(dx, dy) { peWithFloat('Move', () => peFloatMove(PED.D, dx, dy)); peTip('Moved by one pixel. Enter puts it down. Esc puts it back.') }

// ----- buttons -----
function peClick(e) {
  const E = PED; if (!E) return; const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, D = E.D, k = b.dataset.k;
  if (E.ask && !b.closest('#peask')) return;
  if (a == 'ask') return peAnswer(+k);
  if (a == 'adv') { E.adv = !E.adv; return }
  if (a.startsWith('host:')) { if (D.fl) { peDrop(D); peChanged2(1) } if (E.host.on) E.host.on(a.slice(5), b, e); if (PED === E && !/^(INPUT|SELECT)$/.test(e.target.tagName)) peFocus(); return }
  const done = () => { peFocus() };
  switch (a) {
    case 'back': peBack(); break; case 'undo': peDoUndo(); break; case 'redo': peDoRedo(); break; case 'save': peDoSave(); break;
    case 'tips': E.tips = !E.tips; peUISave(); peUIHead(); peTip(''); break; case 'help': peHelp(); break;
    case 'tool': peTool(b.dataset.t); break;
    case 'size': peSize((E.tool == 'pencil' ? E.size : E.esize) + +b.dataset.d); break;
    case 'scope': E.scope = k; peUIOpts(); break;
    case 'swap': peSwapColor(); peUIColor(); peRedraw(); break;
    case 'col': { const c = peParse(b.dataset.c); if (c) { if (e.shiftKey && b.dataset.fav) { peFavDel(c); peUIPal(); break } peSetColor(c); peUIColor(); peRedraw(); if (PEDRAW.includes(E.tool) || E.tool == 'pick') { if (E.tool == 'eraser' || E.tool == 'pick') peTool('pencil', 1) } } break }
    case 'fav': peTip(peFavAdd(PEC.c) ? 'Kept ' + peHex(PEC.c) + ' in your favourites.' : 'That colour is already a favourite.'); peUIPal(); break;
    case 'palall': E.palAll = !E.palAll; peUIPal(); break; case 'palw': E.palWhole = +k; peUIPal(); break;
    case 'zin': peZoomStep(1); break; case 'zout': peZoomStep(-1); break; case 'zfit': peZoomFit(); break; case 'bs': peBsSet(!E.bs.on); break; case 'bsedit': peBsSwap(); break; case 'grid': E.grid = !E.grid; peUISave(); peUIStat(); peRedraw(); break;
    case 'pvpl': E.pv.play = E.pv.play ? 0 : 1; peUIPrev(); break; case 'pvrs': E.pv.t = 0; break; case 'pvpr': pePvStep(E, -1); break; case 'pvnx': pePvStep(E, 1); break;
    case 'pvzi': E.pv.zoom = Math.min(12, E.pv.zoom + 1); peUIPrev(); break; case 'pvzo': E.pv.zoom = Math.max(1, E.pv.zoom - 1); peUIPrev(); break; case 'pvz1': E.pv.zoom = E.pv.zoom == 1 ? 3 : 1; peUIPrev(); break;
    case 'pvs': E.pv.speed = +k; peUIPrev(); break; case 'pvv': E.pv.view = k; peUIPrev(); break; case 'pvbg': E.pv.bg = k; peUIPrev(); break; case 'pvan': E.pv.anim = +k; E.pv.t = 0; peUIPrev(); break;
    case 'pvlock': E.pv.lock = E.pv.lock ? 0 : 1; E.pv.si = D.si; peUIDir(); break;
    case 'dir': if (e.shiftKey && !E.pv.lock) { E.pv.si = +k; peUIDir() } else peGoStrip(+k); break;
    case 'frame': peGoFrame(+b.dataset.f); break; case 'fprev': peStepFrame(-1); break; case 'fnext': peStepFrame(1); break;
    case 'fcopy': E.fclip = peCopy(peFrame(D)); peUITime(); peTip('Copied ' + D.label(D.fi) + '. Go to another frame or direction and press PASTE.'); break;
    case 'fpaste': case 'fmirror': if (E.fclip) { if (D.fl) peDrop(D); peEdit(D, a == 'fmirror' ? 'Paste frame mirrored' : 'Paste frame', null, () => peFrame(D).d.set((a == 'fmirror' ? peFlipBuf(E.fclip, 1) : E.fclip).d)); peChanged2(1) } break;
    case 'onion': E.on[k] = E.on[k] ? 0 : 1; peUIOnion(); peRedraw(); break;
    case 'fswapl': case 'fswapr': { const L = D.strips[D.si].f, i = L.indexOf(D.fi), j = i + (a == 'fswapl' ? -1 : 1); if (i < 0 || j < 0 || j >= L.length) { peTip('There is no frame on that side to swap with.'); break } if (D.fl) peDrop(D); D.sel = null; peFrameSwap(D, L[i], L[j]); D.fi = L[j]; peUITime(); peChanged2(1); peTip('Swapped ' + D.label(L[i]) + ' and ' + D.label(L[j]) + '.'); break }
    case 'fto': peCopyTo(); break;
    case 'selall': if (D.fl) peDrop(D); peSelAll(D); peChanged2(1); break; case 'desel': peSelNone(D); peChanged2(1); break;
    case 'copy': peDoCopy(); break; case 'cut': peDoCut(); break; case 'paste': peDoPaste(); break; case 'del': peDoDelete(); break;
    case 'fliph': peWithFloat('Flip', () => peFloatFlip(D, 1)); break; case 'flipv': peWithFloat('Flip', () => peFloatFlip(D, 0)); break;
    case 'rotl': peWithFloat('Turn', F => peFloatRot(D, F.rot - 90)); break; case 'rotr': peWithFloat('Turn', F => peFloatRot(D, F.rot + 90)); break;
    case 'drop': peDrop(D); peChanged2(1); break; case 'cancel': peFloatCancel(D); peChanged2(1); break;
    case 'outline': { if (D.fl) peDrop(D); let n = 0; peEdit(D, 'Outline', null, () => { n = peOutline(D, PEC.c) }); if (n) peUsed(PEC.c); peChanged2(1); peTip(n ? 'Drew a ' + n + '-pixel outline in ' + peHex(PEC.c) + '.' : 'Nothing to outline.'); break }
    case 'revsel': { let n = 0; peEdit(D, 'Revert selection', null, () => { n = peRevert(D, [D.fi], 1) }); peChanged2(1); peTip(n ? n + ' pixel' + (n == 1 ? '' : 's') + ' put back to the original.' : 'The selected pixels already match the original.'); break }
    case 'revf': { if (D.fl) peFloatCancel(D); let n = 0; peEdit(D, 'Revert frame', null, () => { n = peRevert(D, [D.fi]) }); peChanged2(1); peTip(n + ' pixel' + (n == 1 ? '' : 's') + ' put back. Undo brings your version back.'); break }
    case 'reva': peAsk('Restore the original?', '<p>Every frame of <b>' + peEsc(D.title) + '</b> goes back to the original picture.</p><p class=pesm>You can still undo this while the editor is open.</p>', [['CANCEL', ''], ['RESTORE ORIGINAL', 'go', () => { if (D.fl) peFloatCancel(D); const all = D.frames.map((_, i) => i); peEdit(D, 'Restore original', all, () => { peRevert(D, all); peExtSet(D, D.ext0) }); peChanged2(1); peTip('Back to the original. Undo brings your version back.') }]]); break;
  }
  if (a != 'back' && !/^(INPUT|SELECT)$/.test(e.target.tagName)) done();
}
function peSize(v) { const E = PED; v = Math.max(1, Math.min(32, Math.round(+v) || 1)); if (E.tool == 'eraser') E.esize = v; else E.size = v; peUIOpts(); peRedraw() }
function peDoUndo() { const E = PED, n = peUndo(E.D); peUITime(); peUIDir(); peUIHost(); peChanged2(1); peTip(n ? 'Undid: ' + n + '.' : 'Nothing to undo.') }
function peDoRedo() { const E = PED, n = peRedo(E.D); peUITime(); peUIDir(); peUIHost(); peChanged2(1); peTip(n ? 'Redid: ' + n + '.' : 'Nothing to redo.') }
function peDoCopy() { const E = PED; peCopySel(E.D); peUISel(); peTip('Copied. Paste puts it at the same place in any frame or direction.') }
function peDoCut() { const E = PED; peCut(E.D); peChanged2(1); peTip('Cut. Paste puts it back at the same place in any frame.') }
function peDoPaste() { const E = PED; if (!PECLIP) { peTip('Nothing copied yet.'); return } pePaste(E.D); if (!['move', 'select', 'lasso'].includes(E.tool)) peTool('move', 1); peChanged2(1); peTip('Pasted. Drag it or use the arrow keys, then press Enter to put it down.') }
function peDoDelete() { const E = PED, D = E.D; if (D.fl) { const F = D.fl; D.fl = null; D.frames[F.f].d.set(F.under.d); if (!peSame(F.before, D.frames[F.f])) { D.undo.push({ id: ++D.seq, n: 'Delete', ch: [{ f: F.f, b: F.before, a: peCopy(D.frames[F.f]) }] }); D.redo.length = 0 } D.ver++; D.sel = null } else peEdit(D, 'Delete', null, () => peClear(D)); peChanged2(1) }
// press-and-hold buttons (see the original for as long as the button is down)
function peHoldDown(e) { const E = PED, b = e.target.closest && e.target.closest('[data-hold]'); if (!E || !b) return; if (b.dataset.hold == 'cmp') { E.cmp = true; peUIStat(); peRedraw(); E.pv.sig = '' } }
function peHoldUp() { const E = PED; if (E && E.cmp && !E.cmpk) { E.cmp = false; peUIStat(); peRedraw(); E.pv.sig = '' } }

// ----- sliders and number boxes -----
function peInput(e) {
  const E = PED; if (!E) return; const t = e.target, k = t.dataset && t.dataset.i; if (!k) return; const D = E.D, v = +t.value, fin = e.type == 'change';
  const pct = n => Math.max(0, Math.min(100, n)) / 100;
  if (k.startsWith('host:')) { if (E.host.input) E.host.input(k.slice(5), t.type == 'checkbox' ? t.checked : t.value, fin, t); return }
  if (k == 'bs_src') { if (fin) peBsSrc(t.value); return }
  if (k == 'on_tint') { E.on.tint = t.checked ? 1 : 0; peUIOnion(); peRedraw(); return }
  if (k == 'on_front') { E.on.front = t.checked ? 1 : 0; peRedraw(); return }
  if (k.startsWith('on_')) { E.on[k.slice(3)] = Math.max(10, Math.min(90, v)); peRedraw(); return }
  if (t.dataset.f) return;
  if (k == 'size') { if (fin) peSize(v); return }
  if (k == 'sat' || k == 'satn') { peSetHSV(PEC.hsv[0], pct(v), PEC.hsv[2]); peUIColor(); peRedraw(); return }
  if (k == 'val' || k == 'valn') { peSetHSV(PEC.hsv[0], PEC.hsv[1], pct(v)); peUIColor(); peRedraw(); return }
  if (k == 'alp' || k == 'alpn') { const c = PEC.c.slice(); c[3] = Math.round(pct(v) * 255); const hs = PEC.hsv; peSetColor(c, 1); PEC.hsv = hs; peUIColor(); peRedraw(); return }
  if (k == 'cr' || k == 'cg' || k == 'cb') { const c = PEC.c.slice(); c[k == 'cr' ? 0 : k == 'cg' ? 1 : 2] = Math.max(0, Math.min(255, Math.round(v) || 0)); peSetColor(c, 0, 1); peUIColor(); peRedraw(); return }
  if (k == 'hex') { const c = peParse(t.value); if (c) { peSetColor(c, 0, 1); peUIColor(); peRedraw() } else if (fin) { peTip('That is not a colour. Try six letters and numbers, like #76462B.'); t.value = peHex(PEC.c) } return }
  if (k == 'pvsp') { E.pv.speed = Math.max(.05, v / 100); const b = E.root.querySelector('#pepsv'); if (b) b.textContent = Math.round(v) + '%'; if (fin) peUIPrev(); return }
  if (k == 'pvbc') { E.pv.bg = t.value; if (fin) peUIPrev(); return }
  if (['sx', 'sy', 'sw', 'sh', 'sr'].includes(k)) { if (!isFinite(v) || t.value === '') return; const F = peLift(D, 'Move'); if (!F) return; const n = Math.round(v); if (k == 'sx') { F.x = n; peFloatName(D, 'Move') } if (k == 'sy') { F.y = n; peFloatName(D, 'Move') } if (k == 'sw') { F.w = Math.max(1, n); peFloatName(D, 'Resize') } if (k == 'sh') { F.h = Math.max(1, n); peFloatName(D, 'Resize') } if (k == 'sr') { F.rot = ((v % 360) + 360) % 360; peFloatName(D, 'Turn') } peFloatShow(D); peRedraw(); if (fin) { peUIHead(); peUIFrame() } return }
}

// ----- the keyboard -----
function peKey(e) {
  const E = PED; if (!E || E.away) return; if (e.stopPropagation) e.stopPropagation(); const tg = e.target, inp = tg && /^(INPUT|SELECT|TEXTAREA)$/.test(tg.tagName || ''), k = e.key || '', lk = k.toLowerCase(), D = E.D, ctrl = e.ctrlKey || e.metaKey, pd = () => { if (e.preventDefault) e.preventDefault() };
  if (e.type == 'keyup') { if (k == ' ') { E.space = false; if (E.cv) E.cv.style.cursor = 'crosshair'; if (E.bcv) E.bcv.style.cursor = 'crosshair' } if (lk == 'c' && E.cmpk) { E.cmpk = 0; E.cmp = false; peUIStat(); peRedraw(); E.pv.sig = '' } return }
  if (E.ask) { if (k == 'Escape') { pd(); peAnswer(0) } else if (k == 'Enter' && !inp) { pd(); peAnswer(E.ask.length - 1) } return }
  if (inp) { if (k == 'Enter' || k == 'Escape') { pd(); try { tg.blur() } catch (x) {} peFocus(); peUISel() } return }
  if (ctrl) { if (lk == 'z') { pd(); e.shiftKey ? peDoRedo() : peDoUndo() } else if (lk == 'y') { pd(); peDoRedo() } else if (lk == 'c') { pd(); peDoCopy() } else if (lk == 'x') { pd(); peDoCut() } else if (lk == 'v') { pd(); peDoPaste() } else if (lk == 'a') { pd(); if (D.fl) peDrop(D); peSelAll(D); peChanged2(1) } else if (lk == 'd') { pd(); peSelNone(D); peChanged2(1) } else if (lk == 's') { pd(); peDoSave() } return }
  if (E.cx) { if (k == 'Escape') { pd(); if (E.host.on) E.host.on('cxclose') } return }   // the host's page is over the canvas: no drawing keys
  if (E.host.key && E.host.key(e, k)) { pd(); return }
  if (k == ' ') { pd(); if (!E.space) { E.space = true; E.cv.style.cursor = 'grab' } return }
  if (k.startsWith('Arrow')) { pd(); peNudge(k == 'ArrowLeft' ? -1 : k == 'ArrowRight' ? 1 : 0, k == 'ArrowUp' ? -1 : k == 'ArrowDown' ? 1 : 0); return }
  if (k == 'Enter') { pd(); if (D.fl) { peDrop(D); peChanged2(1); peTip('Put down.') } return }
  if (k == 'Escape') { pd(); if (E.drag) { if (E.drag.k == 'draw') peEnd(D); E.drag = null; peChanged2(1) } else if (D.fl) { peFloatCancel(D); peChanged2(1); peTip('Put back where it was.') } else if (D.sel) { peSelNone(D); peChanged2(1) } return }
  if (k == 'Delete' || k == 'Backspace') { pd(); peDoDelete(); return }
  if (e.repeat && !'[]+-=,.'.includes(k)) return;
  const tool = peTools(E).find(q => q[2].toLowerCase() == lk);
  if (tool && !e.shiftKey) { pd(); peTool(tool[0]); return }
  if (lk == 'x') { pd(); peSwapColor(); peUIColor(); peRedraw(); return }
  if (k == '[' || k == ']') { pd(); peSize((E.tool == 'eraser' ? E.esize : E.size) + (k == ']' ? 1 : -1)); if (E.tool != 'pencil' && E.tool != 'eraser') peTool('pencil'); return }
  if (k == '+' || k == '=') { pd(); peZoomStep(1); return } if (k == '-' || k == '_') { pd(); peZoomStep(-1); return } if (k == '0') { pd(); peZoomFit(); return }
  if (k == "'") { pd(); E.grid = !E.grid; peUISave(); peUIStat(); peRedraw(); return }
  if (lk == 'c') { pd(); E.cmpk = 1; E.cmp = true; peUIStat(); peRedraw(); E.pv.sig = ''; return }
  if (lk == 'p') { pd(); E.pv.play = E.pv.play ? 0 : 1; peUIPrev(); return }
  if (lk == 's') { pd(); if (e.shiftKey) peBsSwap(); else peBsSet(!E.bs.on); return }
  if (k == ',') { pd(); peStepFrame(-1); return } if (k == '.') { pd(); peStepFrame(1); return }
  if (k == '<') { pd(); peStepStrip(-1); return } if (k == '>') { pd(); peStepStrip(1); return }
  if (k == '?' || k == 'F1') { pd(); peHelp(); return }
}

// a page of the host's own over the canvas (the Weapon Editor's gameplay numbers); null takes it away. The preview stays.
function peCenter(html) { const E = PED; if (!E) return; let m = E.root.querySelector('#pecx'); if (html == null) { if (m) m.remove(); E.cx = 0; peFocus(); peRedraw(); return } if (!m) { m = document.createElement('div'); m.id = 'pecx'; E.root.querySelector('#pem').appendChild(m) } const st = m.scrollTop; m.innerHTML = html; m.scrollTop = st; E.cx = 1 }
// ----- dialogs -----
function peAsk(title, body, btns) { const E = PED; if (!E) return; let m = E.root.querySelector('#peask'); if (!m) { m = document.createElement('div'); m.id = 'peask'; E.root.appendChild(m) } E.ask = btns; m.innerHTML = `<div class=peak role=dialog aria-label="${peEsc(title)}"><b>${title}</b>${body}<div class=peab>${btns.map(([t, cls], i) => `<button class="${cls || ''}" data-a=ask data-k=${i}>${t}</button>`).join('')}</div></div>` }
function peAnswer(i) { const E = PED; if (!E || !E.ask) return; const b = E.ask[i]; E.ask = null; const m = E.root.querySelector('#peask'), form = {}; if (m) { for (const el of m.querySelectorAll('[data-f]')) form[el.dataset.f] = el.type == 'checkbox' || el.type == 'radio' ? el.checked : el.value; m.remove() } if (b && b[2]) b[2](form); if (PED === E && !E.ask) peFocus() }
// copy this frame (or the whole strip) onto the same place in other strips, mirrored if wanted
function peCopyTo() {
  const E = PED, D = E.D, L = D.strips[D.si].f, i = Math.max(0, L.indexOf(D.fi)), word = E.host.dirs ? 'direction' : 'row';
  peAsk('Copy to other ' + word + 's', `<p>From <b>${peEsc(D.strips[D.si].n)}</b>. Pick where it goes. What is there now is replaced (undo brings it back).</p>
<div class=pefm><label class=pechk><input type=radio name=pect data-f=one checked>Only this frame (${peEsc(D.label(D.fi))})</label><label class=pechk><input type=radio name=pect data-f=all>All ${L.length} frames of this ${word}</label><label class=pechk><input type=checkbox data-f=mir>Flip left to right on the way (for the opposite side)</label></div>
<div class=pecks>${D.strips.map((s, k) => k == D.si ? '' : `<label class=pechk><input type=checkbox data-f=s${k}>${peEsc(s.n)}</label>`).join('')}</div>`,
    [['CANCEL', ''], ['COPY', 'go', f => { const to = D.strips.map((_, k) => k).filter(k => f['s' + k]); if (!to.length) { peTip('Nothing was ticked, so nothing was copied.'); return } if (D.fl) peDrop(D); const cols = f.all ? L.map((_, q) => q) : [i], tf = []; for (const k of to) for (const q of cols) if (D.strips[k].f[q] != null) tf.push([L[q], D.strips[k].f[q]]);
      peEdit(D, 'Copy to ' + word + 's', tf.map(q => q[1]), () => { for (const [a, b] of tf) D.frames[b].d.set((f.mir ? peFlipBuf(D.frames[a], 1) : D.frames[a]).d) }); peChanged2(1); peTip('Copied ' + cols.length + ' frame' + (cols.length == 1 ? '' : 's') + ' to ' + to.map(k => D.strips[k].n).join(', ') + (f.mir ? ', flipped.' : '.')) }]]);
}
function peHelp() {
  const K = [['B E I G R', 'Pencil, Eraser, Eyedropper, Fill, Swap colour'], ['M L V', 'Select box, Select freehand, Move'], ['Alt+click or right-click', 'Pick the colour of a pixel while drawing'], ['X', 'Switch to the colour used before'], ['[ and ]', 'Brush smaller / bigger'], ['Mouse wheel, + and −', 'Zoom in and out'], ['0', 'Show the whole frame'], ['Space+drag, or middle mouse', 'Move the picture around'], ["'", 'Pixel grid on / off'], ['Arrow keys', 'Move the selection (or the whole drawing) by one pixel'], ['Enter / Esc', 'Put a moved part down / put it back'], ['Ctrl+Z / Ctrl+Y', 'Undo / Redo'], ['Ctrl+C / X / V', 'Copy / Cut / Paste'], ['Ctrl+A / Ctrl+D', 'Select everything / nothing'], ['Delete', 'Rub out what is selected'], [', and .', 'Previous / next frame'], ['Shift+, and Shift+.', 'Previous / next direction'], ['Hold C', 'See the original'], ['S', 'Side by side: another frame (or the original) beside this one; click it to pick a colour'], ['Shift+S', 'Edit the frame beside instead (the one you were editing goes beside it)'], ['P', 'Play / pause the preview'], ['Ctrl+S', 'Save draft']];
  peAsk('Keyboard shortcuts', `<div class=pehk>${K.map(([k, t]) => `<kbd>${peEsc(k)}</kbd><span>${peEsc(t)}</span>`).join('')}</div>`, [['CLOSE', 'go']]);
}
// unsaved pixel work asks before the page is closed (the Workshop's shared guard)
if (typeof wsGuard == 'function') wsGuard('pixel', () => PED && (peDirty(PED.D) || PED.D.fl) ? (PED.host.kind || 'Pixel editor') + ': ' + PED.D.title : '');
