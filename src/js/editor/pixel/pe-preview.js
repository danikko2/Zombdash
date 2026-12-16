//# editor/pixel/pe-preview.js — The shared pixel editor's live preview: the animation keeps playing on its own clock beside the canvas and reads the frames as they are being edited, so a change shows on the next frame without the animation starting again. Also keeps the timeline's thumbnails fresh.
// ---------- pixel editor: the live preview ----------
// E.pv: {play, t (seconds on the animation's own clock), speed, zoom, view ('mod' | 'orig' | 'both'), bg, lock (follow the edited
// direction), si (the direction shown when unlocked), anim (which of the host's animations)}. Editing never touches t.
const PEBG = [['check', 'Checkerboard (see-through)'], ['#0A0E0C', 'Dark'], ['#8C8F8A', 'Grey'], ['#ECF3E6', 'Light'], ['grass', 'Grass, like outdoors in the game'], ['road', 'Street, like a road in the game']];
function pePvAnims(E) { return E.host.anims && E.host.anims.length ? E.host.anims : [{ n: 'All frames', fps: 8, frames: (D, si) => D.strips[si].f }] }
function pePvFrames(E) { const pv = E.pv, A = pePvAnims(E), a = A[Math.min(pv.anim, A.length - 1)], si = pv.lock ? E.D.si : pv.si; return { f: a.frames(E.D, si) || [], fps: a.fps || 8, a } }
// which frame of the animation is showing at time t
function pePvIndex(t, fps, n) { return n ? ((Math.floor(t * fps) % n) + n) % n : 0 }
function pePvStart(E) {
  const step = now => {
    if (PED !== E) return; const pv = E.pv, dt = Math.min(.1, Math.max(0, (now - (pv.last || now)) / 1000)); pv.last = now; if (pv.play) pv.t += dt * pv.speed;
    try { pePvDraw(E) } catch (e) {} E.pvraf = requestAnimationFrame(step);
  }; E.pvraf = requestAnimationFrame(step);
}
function pePvDraw(E) {
  const pv = E.pv, D = E.D, cv = E.pcv; if (!cv) return; const F = pePvFrames(E), n = F.f.length, i = pePvIndex(pv.t, F.fps, n), fi = n ? F.f[i] : D.fi;
  // the timeline: thumbnails follow the picture, and a mark follows the frame being played
  if (E.thv !== D.ver + ':' + D.si) { E.thv = D.ver + ':' + D.si; peThumbs(E) }
  if (pv.fr !== fi) { pv.fr = fi; peMarkPlaying(E, fi) }
  const d = peDpr(), r = cv.parentNode.getBoundingClientRect(), W = Math.max(40, Math.floor(r.width * d)), H = Math.max(40, Math.floor(r.height * d));
  const sig = [D.ver, fi, pv.zoom, pv.view, pv.bg, W, H, E.cmp].join(); if (sig === pv.sig) return; pv.sig = sig;
  if (cv.width != W || cv.height != H) { cv.width = W; cv.height = H }
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; pePvBg(g, W, H, pv.bg, d);
  if (E.host.preview) { E.host.preview(g, { E, t: pv.t, fi, W, H, d, view: pv.view, zoom: pv.zoom }); return }
  const z = Math.max(1, Math.round(pv.zoom * d)), w = D.w * z, h = D.h * z, both = pv.view == 'both', gap = Math.round(14 * d), tot = both ? w * 2 + gap : w, x0 = Math.round((W - tot) / 2), y0 = Math.round((H - h) / 2 + (both ? 6 * d : 0));
  const put = (b, x, lab) => { g.drawImage(peFrameCanvas(E, b, 'pc'), x, y0, w, h); if (lab) { g.font = `600 ${Math.round(10 * d)}px Barlow,system-ui,sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(10,14,12,.7)'; const tw = g.measureText(lab).width + 8 * d; g.fillRect(x + w / 2 - tw / 2, y0 - 16 * d, tw, 13 * d); g.fillStyle = '#ECF3E6'; g.fillText(lab, x + w / 2, y0 - 6 * d) } };
  if (both) { put(D.orig[fi], x0, 'ORIGINAL'); put(D.frames[fi], x0 + w + gap, 'EDITED') } else put(pv.view == 'orig' ? D.orig[fi] : D.frames[fi], x0, pv.view == 'orig' ? 'ORIGINAL' : '');
}
function pePvBg(g, W, H, bg, d) {
  if (bg == 'check') { const q = Math.round(8 * d); g.fillStyle = '#2B302E'; g.fillRect(0, 0, W, H); g.fillStyle = '#353B38'; for (let y = 0, j = 0; y < H; y += q, j++) for (let x = (j & 1) * q; x < W; x += q * 2) g.fillRect(x, y, q, q); return }
  if (bg == 'grass' || bg == 'road') { g.fillStyle = bg == 'grass' ? '#4E7A3C' : '#55585C'; g.fillRect(0, 0, W, H); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, q = Math.round(2 * d); g.fillStyle = bg == 'grass' ? '#456E35' : '#4C4F53'; for (let i = 0; i < W * H / (900 * d * d); i++) g.fillRect(Math.floor(rnd() * W / q) * q, Math.floor(rnd() * H / q) * q, q * (bg == 'grass' ? 1 : 2), q); g.fillStyle = bg == 'grass' ? '#5A8A45' : '#5E6266'; for (let i = 0; i < W * H / (1400 * d * d); i++) g.fillRect(Math.floor(rnd() * W / q) * q, Math.floor(rnd() * H / q) * q, q, q); return }
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
}
// step the paused (or playing) animation by whole frames
function pePvStep(E, dir) { const F = pePvFrames(E); E.pv.t = (pePvIndex(E.pv.t, F.fps, F.f.length) + dir + .001) / F.fps; if (E.pv.t < 0) E.pv.t += F.f.length / F.fps }
// the timeline's small pictures of the frames on show
function peThumbs(E) { const D = E.D; if (!E.root.querySelectorAll) return; for (const cv of E.root.querySelectorAll('canvas[data-th]')) { const b = D.frames[+cv.dataset.th]; if (!b) continue; if (cv.width != b.w || cv.height != b.h) { cv.width = b.w; cv.height = b.h } const g = cv.getContext('2d'), im = g.createImageData(b.w, b.h); im.data.set(b.d); g.putImageData(im, 0, 0) } }
function peMarkPlaying(E, fi) { if (!E.root.querySelectorAll) return; for (const b of E.root.querySelectorAll('.petf')) b.classList.toggle('pl', +b.dataset.f == fi) }
