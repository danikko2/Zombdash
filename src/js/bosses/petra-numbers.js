//# bosses/petra-numbers.js — every number of the temple guardian's fight (PTRE; map 24, Temple of Nobody), on Game Balance's tab "Petra"; what they do: bosses/petra.js, the scenes: bosses/petra-scene.js (Dec 25, 2026)
const PTRE={
 // her health: a layer of armor (one player, Medium), × for each of the three, × on Hard; how much less a layer has after each life lost in it (share); hit radius; how fast (px a second) somebody walks for whom the
 // warnings are as long as written here (slower survivors get them longer in proportion); how much harder she hits somebody with more than 5 hearts (0 not, .5: with 10 hearts 1.4 ×)
 hp:1350,h1:.9,h2:1,h3:1.05,hH:1.3,lK:.12,hr:46,fT:132,mxK:.5,
 // what counts of a shot: on closed stone, of something that explodes there, on a joint that shows light after a heavy move, while she sits there stunned, on closed stone once there is no pillar and no stump left in the court
 dC:.06,dB:.3,dJ:.45,dO:1.5,dW:.42,
 // walking: speed in the three layers (px a second), how near she comes, seconds between two moves, every warning × with each further layer
 v1:62,v2:76,v3:96,nr:150,g1:1,g2:.78,g3:.58,wk:.94,
 // the run: warning, warning of the next one in a row, speed, half the lane's width, damage, how far it throws you, runs in a row in the three layers; into a pillar: share of the layer it costs her, seconds she sits there,
 // seconds when she pushes off it for the next one; over a stump: share, seconds; at the platform's edge: seconds she needs to turn round
 rnW:1.15,rnQ:.78,rnV:560,rnR:46,rnD:2,rnP:90,rn1:1,rn2:1,rn3:2,cP:.16,cS:4.5,cQ:1.0,tP:.08,tS:2.5,eS:.95,
 // the block swung round in a half circle: warning, reach, how near is too near for it, how wide (degrees), damage, how far it throws you, seconds she is open afterwards
 swW:.82,swR:205,swI:74,swA:200,swD:2,swP:120,swS:1.15,
 // the block brought down: warning, how far off at most, reach, damage; every other slab jumps after it: how far, how fast (px a second), damage, how often in the three layers; seconds the block is stuck
 slW:1,slL:195,slR:64,slD:2,slX:430,slV:300,slE:1,sl1:1,sl2:2,sl3:2,slS:1.45,
 // a pillar's drum sent rolling: warning, speed, half its width, damage, how far; most that lie about
 roW:.95,roV:350,roR:36,roD:2,roL:1300,roN:5,
 // the gaze: seconds until the slit is open, seconds for once round, how wide the light is (degrees), damage, times round in layers two and three, seconds she is spent, seconds until she can do it again
 gzW:3.0,gzT:5.4,gzA:26,gzD:2,gz2:1,gz3:2,gzS:2.6,gzC:34,
 // the small guards: how many she wakes in layers two and three, seconds until the next time, their health, what counts of a shot, speed, damage of a bump
 wk2:2,wk3:3,wkC:30,agH:60,agK:.35,agV:46,agD:1,
 // roots: warning, how long the hedge is (px), seconds it stands, damage to whoever is on it, seconds until the next
 rtW:1.15,rtL:330,rtT:7.5,rtD:1,rtC:16,
 // closing time: seconds until it is dark, how dark (0 to 1), runs out of the dark, seconds between two of them, warning (only her slit), how far you see round yourself (px), seconds until the next time
 ctW:1.5,ctK:.86,ctN:2,ctG:1.9,ctR:1.25,ctL:112,ctC:46,
 // the broom's other end (third layer): warning, sweeps in a row, reach, damage, how far it pushes, seconds she is open afterwards
 brW:1.05,brN:3,brR:185,brD:1,brP:150,brS:1.1,
 // the dead: seconds between two of them, most at a time; how many near her make her sweep them off first
 zG:7.5,zM:6,zQ:3,
 // supplies: a box of ammunition at the latest every … seconds, chance of one out of a broken pillar, a heart at the latest every … seconds when somebody is nearly dead; a layer gone fills everybody's hearts (1 on, 0 off)
 amT:16,amP:.7,hT:26,hB:1,
 // speed × of the scenes; marks on the ground (1 on, 0 off); on a phone: how big the court looks in the fight (1: as everywhere else); how far the picture leans towards her (share of the way)
 sc:1,mk:1,pz:.8,cam:.3,
 // as a survivor: SET IN STONE: seconds to stand still, seconds until it can be had again, seconds of walking it lasts
 stS:1.2,stC:9,stG:2};
const PTRB_=(k,b)=>+PTRE[k+b]||0;   // a number that has one value a layer: PTRB_('rn', 2)
