//# bosses/jones-numbers.js — every number of Farmer Jones's fight on his combine harvester (JNFE), on a Game Balance tab of its own; what they do: bosses/jones.js, bosses/jones-machine.js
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
 // somebody indoors or where she can't go: seconds before she rams the wall, damage to whoever is behind it, how far (px). Bales: how near somebody must be for her to overlook them (px)
 rW:2.2,rD:1,rR:190,hB:210,
 // chaff out of the auger: seconds between, warning, seconds it hangs there, how far it reaches (px), clouds at a time, how thick (0 to 1), how far you still see in it (px)
 hG:12,hW:.9,hT:4.6,hR:124,hN:3,hV:.88,hS:120,
 // bales off the back, from the second mood on: seconds between, speed, damage, how many may lie about, seconds until one falls apart
 bG:8.5,bV:265,bD:1,bN:4,bL:26,
 // the shotgun out of the cab: seconds between, warning, reach, pellets
 gG:3.1,gW:.55,gR:340,gN:5,
 // the dead while he drives: seconds between two, most at a time
 zG:4.6,zM:8,
 // the opening scene's speed ×; on a phone: how big the farm looks in the fight (1: as everywhere else); mk 1: the ground shows where she will charge, 0: only her headlights do
 sp:1,pz:.8,mk:1};
