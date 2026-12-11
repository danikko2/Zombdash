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
// pl: health × for each boss with 1, 2, 3, 4 players (today's wave bosses: 1, 1.75, 1.7, 2.05)
// extra34: extra bosses with 3 or 4 players (today: a second boss)
// hard: health × on Hard; dmg: damage × on Hard; grow: health × every 20 waves past the tier's first wave; spGrow: speed × the same
// stg: stagger each point of damage builds, by the gun's impact profile (ZLWPN in chars/zombie-deaths.js); other: guns not listed
// zdmg: × the damage mini-boss attacks do to ordinary zombies (0 = none)
// pool: which archetypes boss waves deal from, by weight (0 = never)
const MBG = {
  on: 'off',
  sched: { t2: 30, t3: 50, pair: 70 },
  camp: { t2: 7, t3: 13 },
  pl: [1, 1.75, 1.7, 2.05], extra34: 1,
  hard: 1.8, dmg: 2, grow: 1.8, spGrow: 1.1,
  stg: { pistol: 1, smg: .8, shotgun: .9, rifle: 1.2, laser: 1, rocket: 2.5, blast: 2.5, other: 1 },
  zdmg: 1,
  pool: {},
};
const mbOn = () => MBG.on == 'on';

// ---------- the registry ----------
// MBA[id]: an archetype. MBT[ZT id]: { a: archetype id, i: tier 0-2 }.
// An archetype definition: { n (family name), tiers: [3 tier objects], states: [valid state names], pick(z, M, c) (choose
// an attack), hooks… (see miniboss/core.js "archetype hooks") }.
// A tier object holds the ZT fields (n, hp, sp, r = wall radius, hr = bullet hit radius, c, v = scrap) plus everything
// the framework reads: see the field list at the top of miniboss/juggernaut.js.
const MBA = {}, MBT = {};
function mbArch(id, A) {
  if (MBA[id]) return MBA[id];
  A.id = id; MBA[id] = A; if (MBG.pool[id] == null) MBG.pool[id] = 1;
  A.tiers.forEach((D, i) => {
    D.boss = 1; D.mb = 1; D.arch = id; D.tier = i;
    const t = ZT.length; ZT.push(D); D.t = t; MBT[t] = { a: id, i };
    if (typeof ZV == 'object' && D.voice) ZV[t] = D.voice;
    if (typeof ZCR == 'object' && ZCR.foot) ZCR.foot[t] = D.foot;   // the crowd system's footprint (zombies/crowd.js)
  });
  return A;
}
// a mini-boss type? (ZT id) and its tier object
const mbIs = t => !!MBT[t];
const mbDef = (a, i) => MBA[a] && MBA[a].tiers[i];
