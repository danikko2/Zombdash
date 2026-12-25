//# weapons/secret-5.js — the secret guns' sounds: one-shots (SF) and the ones that go on while something does (hum of the coils, whirr of the mace, breath of cold, crackle of the arc) (Dec 25, 2026)
const arsTone = (t, d, f0, f1, dur, v, ty = 'sine', at = .004) => osc(ty, f0, f1, t, dur, v, d, at);
// a piece of metal struck: a few partials that ring out, each shorter the higher it is
const arsRing = (t, d, f, dur, v, P = [1, 2.76, 5.4, 8.93]) => P.forEach((k, i) => arsTone(t, d, f * k, f * k * .995, dur / (1 + i * .8), v / (1 + i * 1.3), 'sine', .002));
const arsGlass = (t, d, n, v, span) => { for (let i = 0; i < n; i++) { const u = t + Math.random() * span, f = 2200 + Math.random() * 4200; arsTone(u, d, f, f * .98, .05 + Math.random() * .12, v * (.4 + Math.random() * .6), Math.random() < .3 ? 'triangle' : 'sine', .001) } };
Object.assign(SF, {
  // one of the four found: a low swell, then four notes climbing into a bell
  arsfind: (t, d) => { noise(t, .5, .12, d, 'bandpass', 300, 2600, 1.2, .25); osc('sine', 98, 98, t, .9, .3, d, .1); [392, 523.25, 659.25, 1046.5].forEach((f, i) => { osc('triangle', f, f, t + .28 + i * .11, .5, .16, d, .004); osc('sine', f * 2, f * 2, t + .28 + i * .11, .35, .05, d, .004) }); osc('sine', 1568, 1568, t + .74, .9, .08, d, .004); return 1.7 },
  // Final Notice: the five coils catching, each a step higher; let go too soon; the shot (a crack, a drop, the air torn open and falling back); the wall
  arsfizz: (t, d) => { arsTone(t, d, 420, 60, .35, .14, 'sawtooth'); noise(t, .3, .08, d, 'bandpass', 900, 200, 2); return .36 },
  finalnotice: (t, d) => { noise(t, .05, 1, d, 'highpass', 1800, 700); arsTone(t, d, 2600, 90, .16, .34, 'sawtooth', .001); arsTone(t, d, 190, 34, .55, .95, 'sine', .001); arsTone(t + .01, d, 95, 28, .8, .5, 'triangle', .002); noise(t + .02, .5, .6, d, 'lowpass', 2600, 160); noise(t + .08, 1.1, .2, d, 'bandpass', 700, 180, .7, .1); arsTone(t + .05, d, 1320, 1290, .9, .05); arsTone(t + .05, d, 1980, 1930, .7, .03); return 1.25 },
  arshole: (t, d) => { noise(t, .35, .55, d, 'lowpass', 1500, 180); arsTone(t, d, 120, 46, .3, .5); noise(t + .1, .9, .1, d, 'highpass', 3000, 5000, .7, .1); return 1 },
  // reload: the spent coil hisses, a slug drops in, the breech shuts, the drum winds up again
  rlfn: (t, d) => { noise(t, .7, .2, d, 'highpass', 2600, 5200, .7, .03); arsClk(t + .5, d, .5); arsRing(t + .82, d, 620, .22, .2); noise(t + .82, .05, .4, d, 'lowpass', 1200, 300); arsClk(t + 1.2, d, .9); arsTone(t + 1.2, d, 110, 70, .1, .5); arsTone(t + 1.35, d, 90, 260, .8, .09, 'sawtooth', .2); return 2.2 },
  // Return to Sender: the throw; bonk (a dull heavy blow with gold in it), clang (somebody big, a wall); in his hand again; caught at the right moment, higher every time; too soon; called back; the swing
  returnsender: (t, d) => { noise(t, .28, .55, d, 'bandpass', 380, 1500, 1.1, .05); arsTone(t, d, 130, 70, .16, .4); arsTone(t + .02, d, 660, 640, .2, .05); return .32 },
  arsbonk: (t, d) => { arsTone(t, d, 170, 52, .16, .8, 'sine', .001); noise(t, .07, .6, d, 'lowpass', 1400, 260); arsRing(t, d, 523, .34, .13); return .36 },
  arsclang: (t, d) => { noise(t, .04, .7, d, 'highpass', 1500, 900); arsRing(t, d, 392, .75, .34); arsRing(t + .004, d, 587, .5, .16); arsTone(t, d, 120, 60, .14, .5); return .85 },
  arshand: (t, d) => { noise(t, .05, .45, d, 'lowpass', 900, 200); arsTone(t, d, 210, 120, .08, .4); return .1 },
  arsmiss: (t, d) => { arsTone(t, d, 240, 170, .12, .16, 'triangle'); return .13 },
  arswhistle: (t, d) => { arsTone(t, d, 1500, 2300, .12, .16); arsTone(t + .13, d, 2300, 1700, .16, .14); return .3 },
  arsswing: (t, d) => { noise(t, .2, .6, d, 'bandpass', 260, 1100, 1, .06); arsTone(t, d, 95, 60, .16, .3); return .22 },
  rlrs: (t, d) => { arsRing(t, d, 523, .3, .1); return .3 },
  // Cold Case: the valve opening; somebody turned to ice; a figure breaking; a fire going out; ice and water poured in
  coldcase: (t, d) => { noise(t, .16, .22, d, 'highpass', 1800, 4200, .8, .02); return .18 },
  arsfreeze: (t, d) => { arsGlass(t, d, 9, .07, .16); arsTone(t, d, 900, 2400, .16, .07); noise(t, .2, .16, d, 'highpass', 4200, 6500, .8, .02); arsTone(t + .06, d, 180, 120, .12, .2); return .3 },
  arsbreak: (t, d) => { noise(t, .06, .7, d, 'highpass', 2200, 4000); noise(t + .01, .22, .35, d, 'bandpass', 3400, 1500, 1.4); arsGlass(t, d, 16, .12, .28); arsTone(t, d, 260, 90, .1, .35); return .45 },
  arshiss: (t, d) => { noise(t, .5, .3, d, 'highpass', 2200, 3800, .6, .02); return .5 },
  rlcc: (t, d) => { arsClk(t, d, .7); for (let i = 0; i < 8; i++) { const u = t + .3 + Math.random() * .9; arsRing(u, d, 1500 + Math.random() * 1600, .06, .1, [1, 2.4]); noise(u, .03, .2, d, 'highpass', 2500) } noise(t + .3, 1, .12, d, 'bandpass', 900, 2200, 1.2, .2); arsClk(t + 1.55, d, .9); arsTone(t + 1.55, d, 160, 100, .08, .4); noise(t + 1.8, .4, .16, d, 'highpass', 2400, 4800, .7, .06); return 2.3 },
  // Power Trip: the breaker thrown; too hot; the burst; a dead trigger; ready again; fresh fuses
  powertrip: (t, d) => { arsClk(t, d, .8); noise(t + .01, .12, .35, d, 'bandpass', 2600, 900, 2); return .16 },
  arswarn: (t, d) => { osc('square', 1180, 1180, t, .05, .09, d, .002); return .06 },
  arsburst: (t, d) => { noise(t, .05, 1, d, 'highpass', 1600, 800); arsTone(t, d, 240, 30, .7, .95, 'sine', .001); noise(t + .01, .6, .7, d, 'lowpass', 3200, 140); for (let i = 0; i < 9; i++) noise(t + .05 + i * .07 * (1 + Math.random() * .5), .04, .4 - i * .035, d, 'bandpass', 1600 + Math.random() * 3000, 0, 3); arsTone(t + .08, d, 900, 50, .9, .12, 'sawtooth'); return 1.2 },
  arsdud: (t, d) => { arsClk(t, d, .7); noise(t + .02, .05, .16, d, 'bandpass', 3200, 0, 4); return .08 },
  arsready: (t, d) => { arsTone(t, d, 880, 880, .09, .14, 'triangle'); arsTone(t + .09, d, 1320, 1320, .16, .14, 'triangle'); return .26 },
  rlpt: (t, d) => { arsClk(t, d, .8); arsClk(t + .35, d, .6); arsClk(t + .62, d, .6); arsClk(t + .89, d, .6); arsTone(t + 1.3, d, 110, 70, .12, .5); arsClk(t + 1.3, d, 1); arsTone(t + 1.45, d, 55, 110, .8, .14, 'sawtooth', .25); arsTone(t + 1.45, d, 110, 220, .8, .05, 'square', .25); return 2.3 }
});
// (the three loudest, brought down to where the rest of the game's loud sounds are: measured with tools/sound-check.js)
for (const [n, k] of [['finalnotice', .47], ['arsburst', .54], ['arsclang', .66]]) { const f = SF[n]; SF[n] = (t, d) => { const g = AU.c.createGain(); g.gain.value = k; g.connect(d); return f(t, g) } }
for (let i = 1; i <= 5; i++) { const f = 330 * Math.pow(2, (i - 1) / 5); SF['arscoil' + i] = (t, d) => { arsClk(t, d, .25 + .08 * i); arsTone(t, d, f, f * 1.01, .22, .1 + .015 * i, 'triangle'); if (i == 5) { arsTone(t + .05, d, f * 2, f * 2, .35, .1); arsTone(t + .05, d, f * 3, f * 3, .3, .05) } return .4 } }
for (let i = 1; i <= 4; i++) { const f = 523.25 * Math.pow(2, [0, 4, 7, 12][i - 1] / 12); SF['arscatch' + i] = (t, d) => { arsRing(t, d, f, .5, .3); arsTone(t + .05, d, f * 1.5, f * 1.5, .3, .12, 'triangle'); noise(t, .05, .4, d, 'lowpass', 1200, 300); return .55 } }
// a small hard click: a latch, a switch, a breech
function arsClk(t, d, v) { noise(t, .012, .5 * v, d, 'highpass', 2600); osc('square', 1900, 900, t, .018, .1 * v, d, .001); noise(t + .004, .03, .3 * v, d, 'bandpass', 1500, 0, 3); osc('sine', 240, 160, t, .03, .2 * v, d, .001) }

// ---------- sounds that go on ----------
// arsLoop(kind, player, volume, pitch 0..1): called every frame while it should sound; it dies away by itself a moment after the
// last call (a pause, the end of the run). Each is a handful of nodes made once per player and kind and let go after two seconds of silence.
const ARSLP = new Map();
const ARSLM = {
  // the coils: a low hum that climbs, a whine two octaves over it
  rail(c, g) { const a = c.createOscillator(), b = c.createOscillator(), w = c.createOscillator(), f = c.createBiquadFilter(), gb = c.createGain(), gw = c.createGain(); a.type = 'sawtooth'; b.type = 'sawtooth'; w.type = 'sine'; f.type = 'lowpass'; f.frequency.value = 500; gb.gain.value = .5; gw.gain.value = .16; a.connect(f); b.connect(gb); gb.connect(f); f.connect(g); w.connect(gw); gw.connect(g); return { n: [a, b, w], p(k, t) { const q = 58 * Math.pow(2, k * 2.3); a.frequency.setTargetAtTime(q, t, .02); b.frequency.setTargetAtTime(q * 1.012, t, .02); w.frequency.setTargetAtTime(q * 8, t, .02); f.frequency.setTargetAtTime(300 + 1900 * k, t, .03) } } },
  // the mace turning over in the air: a whoosh for every half turn
  mace(c, g) { const s = c.createBufferSource(), f = c.createBiquadFilter(), m = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = AU.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 1.6; m.gain.value = .5; lg.gain.value = .5; l.frequency.value = 5; l.connect(lg); lg.connect(m.gain); s.connect(f); f.connect(m); m.connect(g); return { n: [s, l], p(k, t) { f.frequency.setTargetAtTime(420 + 900 * k, t, .04); l.frequency.setTargetAtTime(4.5 + 4 * k, t, .04) } } },
  // the breath of cold: air through a wide horn, with a glassy edge
  cold(c, g) { const s = c.createBufferSource(), f = c.createBiquadFilter(), h = c.createBiquadFilter(), gh = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = AU.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = .7; h.type = 'highpass'; h.frequency.value = 4200; gh.gain.value = .5; l.frequency.value = 3.1; lg.gain.value = 240; l.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); s.connect(h); h.connect(gh); gh.connect(g); return { n: [s, l], p() {} } },
  // the arc: mains hum with teeth, and noise cut into crackles by two pulses that never meet
  arc(c, g) { const o = c.createOscillator(), o2 = c.createOscillator(), go = c.createGain(), s = c.createBufferSource(), f = c.createBiquadFilter(), m = c.createGain(), l = c.createOscillator(), l2 = c.createOscillator(), lg = c.createGain(), lg2 = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 100; o2.frequency.value = 50; go.gain.value = .22; o.connect(go); o2.connect(go); go.connect(g); s.buffer = AU.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = 1.1; m.gain.value = .35; l.type = 'square'; l2.type = 'sawtooth'; l.frequency.value = 23; l2.frequency.value = 37; lg.gain.value = .4; lg2.gain.value = .3; l.connect(lg); l2.connect(lg2); lg.connect(m.gain); lg2.connect(m.gain); s.connect(f); f.connect(m); m.connect(g); return { n: [o, o2, s, l, l2], p(k, t) { o.frequency.setTargetAtTime(100 + 120 * k * k, t, .05); f.frequency.setTargetAtTime(2500 + 2600 * k, t, .05); l.frequency.setTargetAtTime(20 + 26 * k, t, .05) } } }
};
function arsLoop(k, p, v, u) {
  const c = AU.c; if (!c || c.state != 'running' || !AU.sf || S.sv <= 0) return; const id = k + (p && p.pi || 0); let L = ARSLP.get(id); const t = c.currentTime;
  if (!L || L.c !== c) { const g = c.createGain(); g.gain.value = 0; L = ARSLM[k](c, g); L.g = g; L.c = c; g.connect(AU.sf); for (const n of L.n) n.start(t); ARSLP.set(id, L) }
  const G = L.g.gain; if (G.cancelScheduledValues) G.cancelScheduledValues(t); G.setTargetAtTime(v * (MPn ? .7 : 1), t, .025); G.setTargetAtTime(0, t + .12, .05); L.p(u || 0, t); L.t = t;
}
function arsLoopOff() { const c = AU.c; if (!ARSLP.size || !c) return; for (const [id, L] of ARSLP) if (L.c !== c || c.currentTime - L.t > 2) { ARSLP.delete(id); try { for (const n of L.n) n.stop(c.currentTime); L.g.disconnect() } catch (e) {} } }
// what sounds now, from what is going on (every frame, arsUpd)
function arsNoise() {
  try { for (const p of PL || []) { const A = p.ars; if (!A) continue; if (A.ch > 0) arsLoop('rail', p, .1 + .16 * A.ch, A.ch); if (A.co > 0) arsLoop('cold', p, .5, 0); if (A.ao > 0) arsLoop('arc', p, .24 + .1 * (A.heat || 0), A.heat || 0);
    if (A.mc) { const M = A.mc, d = Math.hypot(M.x - p.x, M.y - p.y); arsLoop('mace', p, .75 * Math.max(.12, 1 - d / 520), M.ph ? Math.min(1, M.v / 900) : .3) } } arsLoopOff() } catch (e) { arsErr('sound', e) }
}
