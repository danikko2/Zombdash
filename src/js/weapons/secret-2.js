//# weapons/secret-2.js — how they shoot (Dec 25, 2026)
// ---------- sounds ----------
Object.assign(SF, {
  // one of the four found: a low swell, then four notes climbing into a bell
  arsfind: (t, d) => { noise(t, .5, .12, d, 'bandpass', 300, 2600, 1.2, .25); osc('sine', 98, 98, t, .9, .3, d, .1); [392, 523.25, 659.25, 1046.5].forEach((f, i) => { osc('triangle', f, f, t + .28 + i * .11, .5, .16, d, .004); osc('sine', f * 2, f * 2, t + .28 + i * .11, .35, .05, d, .004) }); osc('sine', 1568, 1568, t + .74, .9, .08, d, .004); return 1.7 },
  finalnotice: (t, d) => SF.rocket ? SF.rocket(t, d) : .3, returnsender: (t, d) => SF.swoosh ? SF.swoosh(t, d) : .3, coldcase: (t, d) => { noise(t, .2, .2, d, 'highpass', 2400, 5200, .8, .03); return .22 }, powertrip: (t, d) => { noise(t, .1, .2, d, 'bandpass', 2600, 0, 3); return .12 },
  rlfn: (t, d) => rlPlay('rk', t, d), rlrs: (t, d) => rlPlay('pi', t, d), rlcc: (t, d) => rlPlay('rk', t, d), rlpt: (t, d) => rlPlay('bl', t, d)
});
