//# intro/logo.js — The Zombdash logo between the studio door and the menu: moved in code over black, on the music's clock
// Timings measured frame by frame from the owner's preview video (Zombdash_Animated_Startup_Preview, 60 fps).
const ZLG = {
  src: 'data:image/webp;base64,{{asset:logo/zombdash.webp}}',
  w: 1478 / 1920, tall: .92,   // width as a share of a 16:9 picture that fits the screen; on a tall screen, of the screen's width
  in: .183,                    // fades up
  pop: [[0, .798], [.033, .853], [.067, .908], [.1, .955], [.133, .992], [.167, 1.02], [.2, 1.035], [.217, 1.038], [.233, 1.035], [.467, 1], [.6, .998]],   // [seconds, size]
  beat: [.6, 3.45, .2, .0135, .045],   // small pulses: from, to, every, how much, how fast each dies away
  out: [3.4, 6.4, .942],       // fades away: from, to, size at the end
  menu: 5.8,                   // the menu is built behind the black
  lift: 6.3,                   // the black starts to clear, once the logo is all but gone
  end: 6.620875,               // the menu is clear and can be used, as the lobby theme starts
  wait: 1.2,                   // longest wait for the sound before it goes ahead without it
  skip: [.8, .35],             // a tap skips it after this long; the black then clears in this long
};
let ZL = null; const ZLI = document.createElement('img'); ZLI.src = ZLG.src;
function zlSize(t) {
  const P = ZLG.pop, B = ZLG.beat, O = ZLG.out; let s = P[P.length - 1][1];
  for (let i = 1; i < P.length; i++) if (t < P[i][0]) { const a = P[i - 1], b = P[i]; s = a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); break }
  if (t >= O[0]) return s + (O[2] - s) * Math.min(1, (t - O[0]) / (O[1] - O[0]));
  if (t >= B[0] && t < B[1]) s += B[3] * Math.exp(-((t - B[0] + 1e-6) % B[2]) / B[4]);
  return s;
}
const zlAlpha = t => Math.max(0, Math.min(1, t / ZLG.in, 1 - (t - ZLG.out[0]) / (ZLG.out[1] - ZLG.out[0])));
function zlStart() {
  mode = 'intro'; CT = 0; ui.innerHTML = '';
  const d = document.createElement('div'), m = ZLI; d.id = 'zlogo';
  d.style.cssText = 'position:absolute;inset:0;z-index:8000;background:#000;overflow:hidden;touch-action:none';
  m.alt = 'Zombdash'; m.draggable = false; m.style.cssText = 'position:absolute;left:50%;top:50%;opacity:0;will-change:transform,opacity;pointer-events:none';
  d.appendChild(m); document.getElementById('game').appendChild(d);
  d.addEventListener('pointerdown', e => { e.stopPropagation(); introTap() });
  ZL = { d, m, t: 0, w: 0, go: 0, a: null, last: null, still: 0, sk: null };
  lbReady();
}
function zlClose() { const z = ZL; ZL = null; if (z) z.d.remove() }
function zlMenu() { if (mode == 'intro') { mode = 'menu'; X.setTransform(1, 0, 0, 1, 0, 0); menu() } }
function zlSkip() {
  const z = ZL; if (z.sk != null || z.t < ZLG.skip[0] || z.t >= ZLG.menu) return;
  z.sk = 0; z.sa = zlAlpha(z.t);
  if (z.a) { AU.trk = 'menu'; lbPlay(null, ZLG.skip[1]); z.a = null }
  zlMenu();
}
// every frame while the logo is up (core/main-loop.js)
function zlgFrame(t) {
  const z = ZL; if (!z) return; const dt = z.last == null ? 0 : Math.max(0, (t - z.last) / 1000); z.last = t;
  const c = AU.c, run = c && c.state == 'running';
  if (!z.go) {   // black until the sound is ready
    z.w += dt; const b = lbReady(); if (!(run && b) && z.w < ZLG.wait && !(run && LBP.bad)) return;
    z.go = 1; if (run && LBP.b) { AU.trk = 'menu'; z.a = lbPlay(0, 0) }
    return;
  }
  // the sound's own clock, so picture and music stay together when frames drop; if that clock stops, ordinary time
  if (z.a && LBP.cur === z.a && run) { const n = c.currentTime - z.a.t0; if (n > z.t) { z.t = n; z.still = 0 } else if (n > 0 && (z.still += dt) > .7) z.a = null }
  else z.t += Math.min(dt, .1);
  if (z.sk != null) z.sk += dt;
  const W_ = Math.min(W, H * 16 / 9) * ZLG.w, w = H > W ? W * ZLG.tall : W_;
  z.m.style.width = w.toFixed(1) + 'px';
  z.m.style.transform = `translate(-50%,-50%) scale(${zlSize(z.t).toFixed(4)})`;
  z.m.style.opacity = (z.sk != null ? z.sa : zlAlpha(z.t)).toFixed(3);
  if (z.t >= ZLG.menu) zlMenu();
  const k = z.sk != null ? z.sk / ZLG.skip[1] : (z.t - ZLG.lift) / (ZLG.end - ZLG.lift);
  if (k >= 1) return zlClose();
  z.d.style.opacity = k > 0 ? (1 - k * k * (3 - 2 * k)).toFixed(3) : 1;
}
if (typeof DTL != 'undefined') DTL.push(['oldi', 'Old opening', 'the old opening scene after the studio door, and the old menu music, to compare with the logo and the recorded lobby theme (reload the game to see it)']);
