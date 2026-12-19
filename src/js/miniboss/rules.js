//# miniboss/rules.js — Mini-boss framework: behaviour rules (which ability a boss uses, and when), as data
// A tier's behaviour is a list of rules (tier.ai). A rule: { id, use: [ability names, done one after another], on (when
// it is looked at), when: { conditions, all must hold }, pri (priority), w (weight), cd (the rule's own cooldown), max
// (most uses in the boss's life; 0 = no limit) }.
//   on 'tick'  : looked at every frame while the boss is chasing its target. Of the rules that pass, the highest
//                priority wins; rules of equal priority are picked at random by weight.
//   on 'spawn' : once, as it finishes arriving · 'getup': each time it has stood up from a stagger ·
//   on 'pop'   : each time one of its weak-point spots pops (it acts as soon as it is chasing again).
//   on 'wall'  : each time a charge of its runs into something solid (after its stun, if it has one).
// When no rule passes it just keeps walking at its target (the fallback). A tier without rules uses the first ready
// ability whose reach holds its target (mbPickAny, miniboss/core.js).
// A rule can only start an ability that is off cooldown, and the state machine runs one ability at a time, so rules can
// never stack actions; nothing here creates zombies or projectiles.
//
// Conditions (MBCOND): each is { j: its name in a definition file, t: kind of value, doc, test(z, M, c, v, A) }.
// c: this frame's view of the target (mbCtx); A: the rule's first ability. Kinds of value: 'ops' = { lt, lte, gt, gte }
// (any of them; mn-mx are the limits of the numbers), 'num', 'bool', 'fx' (a status effect), 'near'.
// New conditions are added here (the Charger's "hit a wall" will be an 'on' event of its own).
const mbOp = (v, o) => !(o.lt != null && !(v < o.lt)) && !(o.lte != null && !(v <= o.lte)) && !(o.gt != null && !(v > o.gt)) && !(o.gte != null && !(v >= o.gte));
const MBCOND = {
  dist: { j: 'distance', t: 'ops', mn: 0, mx: 2000, doc: 'Distance to its target, px', test: (z, M, c, v) => mbOp(c.d, v) },
  reach: { j: 'withinReach', t: 'num', mn: .1, mx: 3, doc: 'Its target is within this × the reach of the rule\'s first ability (1 = just in reach)', test: (z, M, c, v, A) => c.d < mbReach(A) * v },
  ang: { j: 'angleDegrees', t: 'ops', mn: 0, mx: 180, doc: 'How far its target is off its facing, degrees (0 = dead ahead, 180 = right behind)', test: (z, M, c, v) => mbOp(Math.abs(c.da) * 180 / Math.PI, v) },
  hp: { j: 'health', t: 'ops', mn: 0, mx: 1, doc: 'Its health as a share of full (0.5 = half)', test: (z, M, c, v) => mbOp(z.hp / z.mh, v) },
  near: { j: 'playersNear', t: 'near', mn: 0, mx: 4, doc: 'How many players stand within "radius" px, or within "reachScale" × the reach of the rule\'s first ability',
    test: (z, M, c, v, A) => mbOp(c.n(v.r != null ? v.r : mbReach(A) * (v.k != null ? v.k : 1)), v) },
  pl: { j: 'players', t: 'ops', mn: 1, mx: 4, doc: 'How many players are in the game', test: (z, M, c, v) => mbOp(Math.max(1, MPn || 1), v) },
  time: { j: 'time', t: 'ops', mn: 0, mx: 3600, doc: 'Seconds since it arrived', test: (z, M, c, v) => mbOp(MBCLK - M.born, v) },
  stags: { j: 'staggers', t: 'ops', mn: 0, mx: 1000, doc: 'How many times it has been staggered', test: (z, M, c, v) => mbOp(M.n, v) },
  pops: { j: 'pops', t: 'ops', mn: 0, mx: 1000, doc: 'How many of its weak-point spots have been popped', test: (z, M, c, v) => mbOp(M.pops, v) },
  fd: { j: 'frontDamage', t: 'ops', mn: 0, mx: 100000, doc: 'Damage it took from the front in about the last second', test: (z, M, c, v) => mbOp(M.fd, v) },
  rd: { j: 'recentDamage', t: 'ops', mn: 0, mx: 100000, doc: 'Damage it took from anywhere in about the last second', test: (z, M, c, v) => mbOp(M.rd, v) },
  los: { j: 'lineOfSight', t: 'bool', doc: 'true: it can see its target; false: a wall is in the way', test: (z, M, c, v) => !!los(M.gp, c.q) == !!v },
  fx: { j: 'hasEffect', t: 'fx', doc: 'It has this status effect now', test: (z, M, c, v) => mbFxHas(z, v) },
  en: { j: 'energy', t: 'ops', mn: 0, mx: 1, doc: 'Its stored kinetic energy as a share of full (needs a "kinetic" section; 1 = full)', test: (z, M, c, v) => mbOp(M.D.kin ? (M.en || 0) / Math.max(1, M.D.kin.full) : 0, v) },
  wt: { j: 'clingSeconds', t: 'ops', mn: 0, mx: 600, doc: 'Seconds it has been clinging to its wall (not on a wall: never passes)', test: (z, M, c, v) => !!M.wall && mbOp(MBCLK - (M.wallT || 0), v) },
  wall: { j: 'clinging', t: 'bool', doc: 'true: it is clinging to a wall now (a "climb" section); false: it is on the ground', test: (z, M, c, v) => !!M.wall == !!v },
  look: { j: 'targetAimDegrees', t: 'ops', mn: 0, mx: 180, doc: 'How far its target is aiming away from it, degrees (0 = aiming right at it, 180 = its back is turned)', test: (z, M, c, v) => mbOp(c.lk * 180 / Math.PI, v) },
  trl: { j: 'targetReloading', t: 'bool', doc: 'true: its target is reloading now', test: (z, M, c, v) => !!(c.q && c.q.rl > 0) == !!v },
  ceil: { j: 'upOnCeiling', t: 'bool', doc: 'true: it is up on a ceiling now (a "ceiling" section); false: it is not', test: (z, M, c, v) => !!M.ceil == !!v },
  tin: { j: 'targetIndoors', t: 'bool', doc: 'true: its target is indoors (under a crawlable ceiling: indoor floors, building interiors, roofs, the Workshop\'s ceiling boxes)', test: (z, M, c, v) => !!(c.q && mbIndoor(c.q.x, c.q.y)) == !!v },
  brood: { j: 'broodAlive', t: 'ops', mn: 0, mx: 50, doc: 'How many of its brood (zombies its summon made) are alive', test: (z, M, c, v) => mbOp(mbBroodN(z), v) },
  fly: { j: 'flying', t: 'bool', doc: 'true: it is in low flight now (a "flight" section); false: it is on the ground', test: (z, M, c, v) => (M.air == 'low' || M.air == 'up') == !!v },
  rg: { j: 'raging', t: 'bool', doc: 'true: it is raging now (a "rage" section); false: it is not', test: (z, M, c, v) => (M.rgT > 0) == !!v },
  zn: { j: 'zombiesNearby', t: 'ops', mn: 0, mx: 100, doc: 'How many ordinary zombies are within 320 px of it', test: (z, M, c, v) => mbOp(mbZNear(z, 320), v) },
  tfx: { j: 'targetHasEffect', t: 'fx', doc: 'Its target has this status effect now (e.g. "web": held still by a web)', test: (z, M, c, v) => mbFxHas(c.q, v) },
  tnofx: { j: 'targetNoEffect', t: 'fx', doc: 'Its target does not have this status effect now', test: (z, M, c, v) => !mbFxHas(c.q, v) },
  nofx: { j: 'noEffect', t: 'fx', doc: 'It does not have this status effect now', test: (z, M, c, v) => !mbFxHas(z, v) },
};
const MBEVENTS = ['tick', 'spawn', 'getup', 'pop', 'wall', 'takeoff', 'emerge', 'rage'];
// the status effects (miniboss/core.js) a rule or an immunity list may name
const MBFXK = ['acid', 'toxic', 'slow', 'resist', 'heal', 'rage', 'dis', 'grab', 'web', 'sprint', 'rush', 'daze', 'grab'];

// features (miniboss/format.js): is feature id switched on for this tier? is ability k usable (none of its features off)?
// is passive mechanic s ('pursuit', 'kinetic', 'overheat', 'bounce') there and on? (its numbers, or null)
const mbFOn = (D, id) => !D.fon || (D.fon[id] !== '0' && D.fon[id] !== 0);
const mbAbOn = (D, k) => !D.abF || !D.abF[k] || D.abF[k].every(id => mbFOn(D, id));
function mbPas(D, s) { const v = D[MBFPAS[s]]; if (!v) return null; for (const F of D.feat || []) if (F.pas == s && !mbFOn(D, F.id)) return null; return v }
// is ability k off cooldown (its own and its group's) and not switched off?
const mbReady = (M, k) => { const A = M.D.atk[k]; return !!A && !(M.cd[k] > 0) && !(A.grp && M.gc[A.grp] > 0) && mbAbOn(M.D, k) };
// may rule i be used now?
function mbRuleOK(z, M, c, R, i) {
  const U = M.ru[i]; if (U && (U.cd > 0 || (R.max > 0 && U.n >= R.max))) return false;
  if (R.ft && !R.ft.every(id => mbFOn(M.D, id))) return false;
  if (!mbReady(M, R.use[0])) return false;
  const A = M.D.atk[R.use[0]], W = R.when; for (const k in W) if (!MBCOND[k].test(z, M, c, W[k], A)) return false;
  const K = MBAB[A.k]; if (K && K.can && !K.can(z, M, A, c)) return false;   // the ability's own veto (a charge with no room to run)
  return true;
}
// the rule to use for an event ('tick' …): its index in the tier's list, or -1
function mbRulePick(z, M, c, ev) {
  const L = M.D.ai; if (!L || !L.length) return -1; let best = -1, bp = -1e9, n = 0, tw = 0;
  for (let i = 0; i < L.length; i++) { const R = L[i]; if (R.on != ev || R.pri < bp || !mbRuleOK(z, M, c, R, i)) continue; if (R.pri > bp) { bp = R.pri; best = i; n = 1; tw = R.w } else { n++; tw += R.w } }
  if (n <= 1) return best;
  let r = Math.random() * tw; for (let i = 0; i < L.length; i++) { const R = L[i]; if (R.on != ev || R.pri != bp || !mbRuleOK(z, M, c, R, i)) continue; r -= R.w; if (r < 0) return i; best = i }
  return best;
}
// starts rule i: its first ability now, the rest queued behind it
function mbRun(z, M, i) {
  const R = M.D.ai[i], U = M.ru[i] || (M.ru[i] = { n: 0, cd: 0 }); U.n++; U.cd = R.cd || 0; M.rl = R.id;
  M.seq = R.use.slice(1); return mbAttack(z, R.use[0]);
}
// something happened (ev): use the best rule for it, if there is one
function mbEvent(z, ev, c) { const M = z.mbo; if (!M || M.st == 'dying') return false; const i = mbRulePick(z, M, c || mbCtx(z, M), ev); return i >= 0 ? mbRun(z, M, i) : false }
