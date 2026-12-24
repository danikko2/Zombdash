//# bosses/george-numbers.js — every number of George and Gill's encounter at Port Mortem (GEC), on a Game Balance tab of its own; what they do: bosses/george.js
const GEC={
 // Gill: walking speed in the second and third mood (the first: SVS[29].sp), how near it comes, its hit radius, damage of a touch; seconds between attacks in each mood; damage × while it is stunned
 s2:88,s3:104,nr:150,hr:42,tc:1,g1:1.25,g2:1.0,g3:.72,p2:.66,p3:.33,sx:1.5,
 // rush: warning (s), the warning before a second one, speed, speed in the last mood, charges in a row in the three moods, half the lane's width, damage, seconds stunned, stunned by a box
 ruW:.85,ruQ:.5,ruV:560,ruV3:640,ruN1:1,ruN2:2,ruN3:3,ruR:46,ruD:2,ruS:1.9,ruB:2.9,
 // sweep: warning, reach, damage, how far it throws you, seconds until the next
 swW:.45,swR:140,swD:1,swP:85,swC:4.5,
 // flop: crouch, seconds in the air, how high, reach, damage; the ring of water: how far, how fast, damage
 flW:.4,flT:1.05,flH:210,flR:104,flD:2,flX:250,flV:330,flE:1,
 // jet: breath, seconds, how fast it turns (degrees a second), reach, half its width, damage, push
 jtW:.85,jtT:2.1,jtS:44,jtR:660,jtB:15,jtD:1,jtP:210,
 // toss: seconds to lift, in the air, damage, how many may lie about
 tsW:.75,tsT:.9,tsD:2,tsN:3,
 // chum: buckets in the three moods, reach of a puddle, seconds it lies, how fast you walk in it (×), zombies that come, most zombies at a time
 ch1:2,ch2:2,ch3:3,chR:54,chT:8,chS:.55,chZ:2,chM:9,
 // ammunition that falls out of the boxes: chance each time it hits the ring, at least every … seconds
 amP:.55,amT:22,
 // on the way to the boat: seconds until the dead come, seconds between them (first, least), most at a time
 boD:3.5,boA:1.5,boB:.55,boM:24,
 // the monster's size (1: as drawn), the scene's speed ×, on a phone: how big the yard looks in the fight (1: as everywhere else); mk 1: the ground
 // shows where an attack will land (as Dr. Watts's do), 0: only what the monster itself shows
 sz:1,sc:1,pz:.76,mk:1};
