//# raid/raid-numbers.js — RAIDN: every number of the raids (campaign maps 27 and 28) (Dec 25, 2026)
// Game Balance → "The secret base (raid)" edits them all (raidBal, at the end). A list of three goes by the difficulty: Easy, Medium, Hard. The plans (raid/plan-*.js) may name their own where one place is different.
const RAIDN={
 // ---------- who is in it ----------
 cap:60,capLow:44,          // how many alive at once at most; on a phone in low-memory mode. The rest wait
 num:[.8,1,1.15],plNum:.35, // × how many come, by difficulty; + this share for every player after the first
 gap:.16,                   // s between two that come out of the same vent, door or locker
 wake:[.35,1.1],            // s after a room is opened until those in it have noticed (from, to)
 see:210,                   // px: whoever stands about notices somebody this near, when nothing is between them
 far:150,                   // px: nobody who stands about is put nearer than this to a player
 lost:24,lostN:5,           // after so many seconds without a hit, the last few (at most so many) come to the players
 arrowN:4,                  // an arrow points at the last so many
 line:1,                    // the line of arrows on the floor that leads to the task: 1 yes, 0 no
 mbGap:2.2,                 // s between two mini-bosses of one group
 mbT:[-1,0,0],mbH:[.5,.75,1],// mini-bosses by difficulty: so many tiers more or less than the plan says (never below the first); × their health;
 mbD:[.5,1,1],              // × what their blows take
 dim:.34,                   // how dark a room stays that one only looks into, through glass or bars
 // ---------- doors ----------
 near:96,use:76,            // px: a door opens by itself; by hand
 fetch:3,                   // s a door that seals a room waits for those left behind, then fetches them
 hold:.7,                   // s somebody standing in a door holds it before it pushes him clear
 // ---------- reactors ----------
 rT:75,rBack:0,             // s a reactor is held when its plan does not say; share of the bar lost a second while nobody is in the room
 rGap:[1.35,1.05,.85],      // s between two of the rush, by difficulty
 rAlive:[22,30,36],         // most of the rush alive at once, by difficulty
 rK:[1.35,1.1,.95],rM:[.7,.9,1.1],// where the plan names its own rush: × the time between two, × how many alive at once, by difficulty
 rBig:2.2,                  // × the time between two while a mini-boss of the reactor is alive: one looks at him then, not at the crowd
 // ---------- what one gets ----------
 scr:[1.25,1,1.5],          // × the Scrap a cleared room pays, by difficulty
 ammo:.45,med:3,            // an ammunition crate gives this share of what one can carry, for every gun one owns; a first-aid box so many hearts
 heal:[5,3,2],              // hearts back for everybody when a room is cleared, by difficulty
 guard:1.5,                 // s after the glass of a case is broken until its guard is there
 // ---------- lives ----------
 cont:[1,1,0],              // may one continue from the last checkpoint once all lives are gone, by difficulty
 // ---------- the way out (raid-escape.js) ----------
 xK:[1.45,1.3,1.2],xAdd:10, // the clock: the way ÷ the speed of the slowest survivor at the table × this, by difficulty, + so many seconds (a plan may name its own T)
 xLava:.9,                  // how far the lava has come along the way when the time is up (share)
 xMark:1.1,                 // s a mark lies on the ground before something falls there
 xHurt:2,                   // hearts what falls takes
 xRun:.9,                   // the dead who hunt there are at most this × as fast as the slowest survivor at the table
 // ---------- the voice ----------
 vGap:1.2,vIdle:62          // s of quiet between two lines; nobody has moved for so long: a line for that
};
// what a map's module (loaded before the raid's own files) wants done once they are there: RAIDLATER.push(() => raidDoorKind(…))
const RAIDLATER=[];
// one value of a list by difficulty as it stands there, null too (a plan's left:[0,0,null]); a mini-boss of tier 0 in a list does not come at all
const raidO=v=>Array.isArray(v)?v[Math.max(0,Math.min(v.length-1,typeof DIF=='function'?DIF():1))]:v;
const raidD=L=>Array.isArray(L)?+L[Math.max(0,Math.min(L.length-1,typeof DIF=='function'?DIF():1))]:+L;
