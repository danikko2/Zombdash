//# audio/lobby-music.js — The recorded lobby theme (after the Zombdash logo's intro), looping without a gap. See docs/TOOLS.md, "Recorded lobby music"
// One file, one source, one clock: the logo's intro, the first pass of the theme, then the loop's first `head` seconds; from there it
// jumps back to the same place in the first pass, for ever. Built by tools/gen/audio/lobby.js, which prints intro / loop / head.
const LBM = {
  src: '{{asset:sounds/lobby-music.mp3}}',
  intro: 6.620875,           // seconds of logo music before the theme starts
  loop: 22.588229166666668,  // length of the loop
  head: 3.5,                 // how far into the loop the jump back is
  vol: .72,                  // level at full music volume
  in: 1.2, out: .5,          // fade in when coming back to the menu, fade out when leaving it (seconds)
};
const LBP = { b: null, final: 0, bad: 0, c: null, cur: null, wait: 0 };
const lbOld = () => typeof DT == 'function' && DT('oldi');
function lbBytes() { const s = atob(LBM.src), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer }
function lbDecode(c, ok, no) {
  try { let d = 0; const f = b => { if (!d) { d = 1; b ? ok(b) : no() } }, p = c.decodeAudioData(lbBytes(), f, () => f(null)); if (p && p.then) p.then(f).catch(() => f(null)) } catch (e) { no() }
}
// before the first tap there is no sound yet: decode it now, at the usual 48 kHz, so it is ready when the logo starts
function lbPreload() { const O = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; if (!O) return; try { lbDecode(new O(2, 1, 48000), b => { if (!LBP.b) LBP.b = b }, () => {}) } catch (e) {} }
// the music, or null while it is being decoded (then LBP.wait plays it as soon as it can). A device at another rate gets its own copy.
function lbReady() {
  const c = AU.c; if (!c || LBP.bad) return null;
  if (LBP.b && (LBP.final || LBP.b.sampleRate == c.sampleRate)) return LBP.b;
  if (LBP.c !== c) { LBP.c = c;
    const done = () => { LBP.final = 1; if (!LBP.b) LBP.bad = 1; if (LBP.wait) { LBP.wait = 0; if (AU.trk == 'menu' && !LBP.cur) lbTrack('menu') } };
    if (!c.decodeAudioData) done(); else lbDecode(c, b => { LBP.b = b; done() }, done) }
  return LBP.final ? LBP.b : null;
}
// at: seconds into the file (0 = the logo's first sound); without it, the start of the loop
function lbPlay(at, fade) {
  const c = AU.c, b = LBP.b; if (!c || !b) return null; lbStop(fade || .05);
  const s = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime + .05, a = LBM.intro + LBM.head;
  s.buffer = b; s.loop = true; s.loopStart = a; s.loopEnd = a + LBM.loop; s.connect(g); g.connect(AU.lb);
  if (fade) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + fade) } else g.gain.value = 1;
  s.start(t0, at == null ? LBM.intro + LBM.loop : at);
  return LBP.cur = { s, g, t0 };
}
function lbStop(f) { const q = LBP.cur; if (!q) return; LBP.cur = null; const t = AU.c.currentTime; f = f || LBM.out; try { q.g.gain.setTargetAtTime(0, t, f / 4); q.s.stop(t + f * 1.5) } catch (e) {} }
// music() calls this for every change of track. Without the recording (it can't be decoded, or the test switch Old opening) the old tune plays.
function lbTrack(n) { LBP.wait = 0; if (n != 'menu' || lbOld()) return lbStop(); if (lbReady()) lbPlay(null, LBM.in); else if (!LBP.bad) LBP.wait = 1 }
const lbOwns = () => !!(LBP.cur || LBP.wait);
lbPreload();
