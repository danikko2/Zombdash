//# bosses/jones-numbers.js — every number of Farmer Jones's fight on his combine harvester (JNFE: bosses/jones.js, bosses/jones-machine.js) and of the corn on his farm (JNFC: world/s1-farm-2.js, -3), on a Game Balance tab of their own
const JNFE={
 // damage × while she is jammed (he is out there kicking her), × while she is stalled after hitting something solid; his second and third mood begin at this share of her health
 sx:1.6,sc:1.35,p2:.66,p3:.33,
 // driving: how fast after you on open ground in the three moods (px/s; Dave walks 132), × in standing corn, × in a tight turn; how fast she gets there, how fast she brakes (px/s²), her turning circle (px), backing up
 v1:140,v2:155,v3:170,vc:.58,vt:.66,acc:105,brk:260,rt:132,rev:78,
 // the header: how many plants fill it up (a bale does at once), how many run off in a second, seconds she is jammed
 full:125,run:5,jam:4.2,
 // knives: damage, how far they throw you, seconds she holds back after it; damage of being brushed by her side
 kD:2,kP:120,kH:1.1,sD:1,
 // the charge: warning (s), the warning before a second one, speed, how far at most, seconds between two, how many in a row in the three moods, seconds stalled after hitting a building or a tree
 cW:1.05,cQ:.7,cV:335,cL:980,cG:7,cN1:1,cN2:2,cN3:3,cS:2.9,
 // somebody indoors or where she can't go: seconds before she rams the wall, damage to whoever is behind it, how far (px); seconds near somebody without getting nearer before she does the same. Bales: how near somebody must be for her to overlook them (px)
 rW:2.2,rD:1,rR:190,rN:3.4,hB:210,
 // chaff out of the auger: seconds between, warning, seconds it hangs there, how far it reaches (px), clouds at a time, how thick (0 to 1), how far you still see in it (px)
 hG:12,hW:.9,hT:4.6,hR:124,hN:3,hV:.88,hS:120,
 // bales flung over the cab, from the second mood on: seconds between, seconds in the air, how high (px), damage, how near it hits (px), how fast it rolls on, how many may lie about, seconds until one falls apart
 bG:8,bT:1.2,bH:210,bD:1,bR:40,bV:150,bN:4,bL:26,
 // the shotgun out of the cab: seconds between, warning, reach, pellets
 gG:3.1,gW:.55,gR:340,gN:5,
 // the dead while he drives: seconds between two, most at a time. Ammunition he kicks loose when she is jammed: chance, most boxes lying about
 zG:4.6,zM:8,aP:.75,aN:2,
 // the opening scene's speed ×; on a phone: how big the farm looks in the fight (1: as everywhere else); mk 1: the ground shows where she will charge, 0: only her headlights do
 sp:1,pz:.8,mk:1};

// ---------- the corn ----------
// JNFC: the numbers. c: size of a cell (px) of the field as the rules know it; r: from row to row, u: from plant pair to plant pair in a row, H: how tall, each for deep, thin, shut; the rest where it is used
const JNFC={c:8,r:[0,32,36,32],u:[0,28,33,28],H:[0,118,98,118],
 // players at the edge of deep corn: how near their feet come (side, up and down); how fast it pushes somebody out who landed in it (px/s)
 rx:9,ry:5,out:230,
 // walking speed in it (×): players in thin corn, the dead in any, mini-bosses
 vp:.72,vz:.82,vb:.92,
 // shots: every shot gets between b0 and b1 px into the corn (deep; × bt in thin); a rocket this far
 b0:70,b1:260,bt:2.2,brk:120,
 // nobody aims through more than this much corn (px); how far somebody hides in it (px): further off, the dead walk a little beside the way to you (radians)
 los:64,lose:150,err:.55,
 // the wind: px at the top; shaking where somebody pushes through: px, how fast it dies down (s), how long stalks stay bent in thin corn (s)
 wind:5,shake:10,sd:.5,bend:15,bd:7,
 // how far (px) before the edge one sees the eyes of somebody who is about to step out
 eye:110,
 // the view from inside: how far you see clearly, where it is closed, how dark
 v0:86,v1:230,vd:.86,
 // the corn over yourself (0: not drawn … 1)
 me:.34};
