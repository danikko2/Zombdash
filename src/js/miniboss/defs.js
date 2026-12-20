//# miniboss/defs.js — Mini-boss framework: shared settings (MBG) and the archetype registry (mbArch)
// The new wave bosses ("mini-bosses"). Archetypes (Juggernaut, later Wall Crawler, Charger…) are data: each has three
// mutation tiers, and each tier is its own ZT entry, so health bars, drops, scrap, kill counts and every shared zombie
// rule work for it unchanged. The tier object IS the ZT entry: Game Balance edits it in place.
// Other files: miniboss/core.js (one boss: states, attacks, armour, stagger, weak points, status effects),
// miniboss/encounters.js (boss waves), miniboss/draw.js (drawing, health bars, draw order), dev/miniboss-panel.js
// (Game Balance → Mini-bosses, Test Room panel, overlays). Archetypes: miniboss/juggernaut.js.
// The old five wave bosses (ZT 6, 7, 8, 12, 13) are untouched; MBG.on decides which set boss waves use.

// ---------- shared settings (Game Balance → Mini-bosses) ----------
// on: 'on' = boss waves use the new mini-bosses (a test-mode switch until the director approves them), 'off' = the old five
// sched: free play, the wave each tier starts at; pair: the wave from which a top-tier encounter has two bosses
// camp: campaign (its boss wave, wave 10), the campaign map number (1 = the first map) from which each tier is used
// pl: health × for each boss with 1, 2, 3, 4 players, set so that a team takes about as long as one player does alone:
//     the team's size, shared between the bosses it faces (3-4 players face two). The stagger meter grows by the same ×.
//     (the old wave bosses: 1, 1.75, 1.7, 2.05)
// extra34: extra bosses with 3 or 4 players (today: a second boss)
// hard: health × on Hard; dmg: damage × on Hard; grow: health × every 20 waves past the tier's first wave; spGrow: speed × the same
// stg: stagger each point of damage builds, by the gun's impact profile (ZLWPN in chars/zombie-deaths.js); other: guns not listed
// zdmg: × the damage mini-boss attacks do to ordinary zombies (0 = none)
// pool: which archetypes boss waves deal from, by weight (0 = never)
const MBG = {
  on: 'off',
  dazeV: 1,       // the sonic scream's screen effect (blurred edges), × strength: 0 = none (the slow and the scatter stay)
  tele: 'test',   // attack warnings on the ground (arcs, lanes, wave areas, landing marks): 'test' = only in the Test Room, 'on' = everywhere, 'off' = never
  sched: { t2: 30, t3: 50, pair: 70 },
  camp: { t2: 7, t3: 13 },
  pl: [1, 2, 1.5, 2], extra34: 1,
  hard: 1.8, dmg: 2, grow: 1.8, spGrow: 1.1,
  stg: { pistol: 1, smg: .8, shotgun: .9, rifle: 1.2, laser: 1, rocket: 2.5, blast: 2.5, other: 1 },
  zdmg: 1,
  pool: {},
  // a boss's ROLE: 'dedicated' (its own boss wave: the big health bar at the bottom) or 'elite' (one tougher enemy in a
  // regular wave: only the small bar over its head). Elites take these × on health and damage by tier (tier 1, 2, 3, …;
  // past the end, the last). Tier 3 is normally dedicated only (eliteTiers). Starting values for the coming spawning
  // overhaul (project doc claude/miniboss-spawning-v3.md); nothing deals elites yet except the Test Room.
  elite: { hp: [.3, .5, 1], dmg: [1, 1, 1] }, eliteTiers: [1, 1, 0],
  // regular zombie types mini-boss acid and gas don't hurt (ZT type number → 1): Toxic and Toxic the Spitter. Anything that
  // flies (ZT .fly) is spared as well. Other types: Game Balance → Mini-bosses.
  acidImmune: { 10: 1, 11: 1 },
  // campaign scaling: + this share of the tier's health / damage for every campaign level past the first (0 = none, as now)
  lvl: { hp: 0, dmg: 0 },
};
const mbOn = () => MBG.on == 'on';
// a boss's stable name for anything kept between runs (unlock records, statistics, settings): "jug:3" = archetype jug, tier 3.
// ZT type numbers are given out at load time and may change between versions, so never store those.
const mbKey = (a, i) => a + ':' + (i + 1);
function mbFromKey(k) { const m = /^(.+):(\d+)$/.exec(String(k || '')); if (!m || !MBA[m[1]] || !MBA[m[1]].tiers[+m[2] - 1]) return null; return { a: m[1], i: +m[2] - 1, D: MBA[m[1]].tiers[+m[2] - 1] } }
// encounters: MBE[archetype id] (filled from each boss definition's "encounter"; fields in miniboss/encounters.js),
// MBCAMP[map id] a campaign map's own changes, MBE0 the plain one
const MBE = {}, MBCAMP = {}, MBE0 = { n: 1, pop: .35, alive: 0, gap: 1, mix: null, rein: { every: 0, n: 0, max: 0 }, cut: 0, pair: 0 };

// ---------- the registry ----------
// MBA[id]: an archetype (a boss family). MBT[ZT id]: { a: archetype id, i: tier 0-2 }. Official archetypes have plain ids
// ('jug'); community ones (loaded from a definition at run time, miniboss/format.js) live under 'c:<id>', so they can
// never replace an official one. Every archetype is built from a boss definition (docs/BOSS-FORMAT.md) by mbLoad; an
// archetype object: { id, n (family name), tiers: [1-3 tier objects], states (the states it may be in), community (1 or
// absent), def (its definition, checked and filled in), hash }. Official archetypes may add code in MBCODE[id] (extra
// states `st`, a `pick` function, hooks onStagger / onWpBreak / onDie) for anything data can't say; community ones never.
// A tier object holds the ZT fields (n, hp, sp, r = wall radius, hr = bullet hit radius, c, v = scrap) plus everything
// the framework reads (the field tables in miniboss/format.js, MBF).
const MBA = {}, MBT = {}, MBSLOT = {}, MBCODE = {};
// registers an archetype: each tier becomes a ZT entry. Loading the same id again reuses its entries (ZT never shrinks,
// so type numbers stay good); entries of tiers that are gone stay as unused leftovers.
function mbArch(id, A) {
  const sl = MBSLOT[id] || (MBSLOT[id] = []);
  A.id = id; MBA[id] = A; if (!A.community && MBG.pool[id] == null) MBG.pool[id] = 1;
  A.tiers.forEach((D, i) => {
    D.boss = 1; D.mb = 1; D.arch = id; D.tier = i;
    let t = sl[i]; if (t == null) { t = ZT.length; ZT.push(D); sl[i] = t } else ZT[t] = D;
    D.t = t; MBT[t] = { a: id, i };
    if (typeof ZV == 'object' && D.voice) ZV[t] = D.voice;
    // (its footprint is not put in ZCR.foot: the crowd system sizes its grid by the widest entry there, so a big boss would
    // change how every crowd moves even in games without one. mbShove, miniboss/core.js, clears its real footprint itself.)
  });
  for (let i = A.tiers.length; i < sl.length; i++) MBT[sl[i]] = null;
  return A;
}
// takes an archetype out (community only: mbUnload in miniboss/format.js); its ZT entries stay as unused leftovers
function mbArchDrop(id) { for (const t of MBSLOT[id] || []) MBT[t] = null; delete MBA[id] }
// a mini-boss type? (ZT id) and its tier object
const mbIs = t => !!MBT[t];
const mbDef = (a, i) => MBA[a] && MBA[a].tiers[i];

// ---------- field tables ----------
// One table per part of a boss says what each field is: its name in a definition file (j), where it lives on the tier
// object (k, dots for nesting), its default (d), its limits (mn, mx), its step in Game Balance (st) and what it means
// (doc). The checker, the loader, the exporter, Game Balance and docs/BOSS-FORMAT.md are all built from these tables.
// t: 'num' (default) | 'enum' (of: [...]) | 'bool' | 'color' | 'sound' | 'text'. re: 1 = only new bosses pick it up.
const mbN = (j, k, d, mn, mx, doc, o) => Object.assign({ j, k, d, mn, mx, doc, t: 'num' }, o || {});
const mbE = (j, k, d, of, doc) => ({ j, k, d, of, doc, t: 'enum' });
const mbC = (j, k, d, doc) => ({ j, k, d, doc, t: 'color' });
const mbGet = (o, k) => { for (const p of k.split('.')) { if (o == null) return undefined; o = o[p] } return o };
const mbSet = (o, k, v) => { const P = k.split('.'); for (let i = 0; i < P.length - 1; i++) o = o[P[i]] || (o[P[i]] = {}); o[P[P.length - 1]] = v };
