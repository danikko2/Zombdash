//# bosses/jones-numbers.js — every number of Farmer Jones's fight on his combine harvester (JNFE), on a Game Balance tab of its own; what they do: bosses/jones.js, bosses/jones-machine.js
const JNFE={
 // damage × while she is jammed (he is out there kicking her), × while she is stalled after hitting something solid; his second and third mood begin at this share of her health
 sx:1.6,sc:1.35,p2:.66,p3:.33,
 // driving: how fast after you on open ground in the three moods (px/s; Dave walks 132), × in standing corn, × in a tight turn; how fast she gets there, how fast she brakes (px/s²), her turning circle (px), backing up
 v1:140,v2:154,v3:168,vc:.58,vt:.66,acc:105,brk:260,rt:132,rev:78,
 // the header: how many plants fill it up (a bale does at once), how many run off in a second, seconds she is jammed
 full:170,run:6,jam:4.6,
 // knives: damage, how far they throw you, seconds she holds back after it; damage of being brushed by her side
 kD:2,kP:120,kH:1.1,sD:1,
 // the charge: warning (s), the warning before a second one, speed, how far at most, seconds between two, how many in a row in the three moods, seconds stalled after hitting a building or a tree
 cW:1.05,cQ:.7,cV:335,cL:980,cG:7,cN1:1,cN2:2,cN3:3,cS:2.9,
 // chaff out of the auger: seconds between, warning, seconds it hangs there, how far it reaches (px), clouds at a time, how thick (0 to 1)
 hG:12,hW:.85,hT:6,hR:128,hN:3,hV:.9,
 // bales off the back, from the second mood on: seconds between, speed, damage, how many may lie about
 bG:8.5,bV:265,bD:1,bN:5,
 // the shotgun out of the cab: seconds between, warning, reach, pellets
 gG:3.1,gW:.55,gR:340,gN:5,
 // the dead while he drives: seconds between two, most at a time
 zG:4.6,zM:8,
 // the opening scene's speed ×; on a phone: how big the farm looks in the fight (1: as everywhere else); mk 1: the ground shows where she will charge, 0: only her headlights do
 sp:1,pz:.8,mk:1};
