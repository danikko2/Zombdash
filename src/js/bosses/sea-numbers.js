//# bosses/sea-numbers.js — every number of the ocean fight with Gill (SEAC), on Game Balance's tab "Gill at sea"; what they do: bosses/sea-fight.js, the boat: bosses/sea-boat.js
const SEAC={
 // Gill: health, the share of it more for each further player; second and third mood start at (share of health); how many things he does in each mood at least, however hard he is hit; from which second of the fight he tires, and how much more every hit counts for each minute after that (so weak guns get there too; his pauses grow by two thirds of it); how much less health he has after each life lost out here (share); seconds he swims round her between attacks in each mood; how much shorter every warning gets with each further mood (×); damage × at an opening (out of breath, jaws in the planks, tail on the deck), × on back, hands and tail otherwise;
 // hit radius of the head and of the rest (×: 1 as drawn); how fast he swims round her (px a second, seen from the boat), how far off her side when he is near, and when he ranges wide
 hp:900,hpP:.95,p2:.67,p3:.34,nA:5,tT:120,tK:.7,lK:.25,g1:2.6,g2:2.1,g3:1.6,wk:.88,sx:1.6,sb:.7,hr:1,hb:1,swV:390,swG:210,swF:620,
 // the boat: top speed (px a second), seconds to get there, seconds to lose it, how fast she turns (degrees a second) at speed and at rest, how much she slides sideways in a turn (seconds),
 // st 0: she turns where you push, 1: left and right are the rudder, up and down the throttle; her speed and turning when nobody steers; how often George does the right thing at the wheel when nobody has it (0: he does not go there in the fight … 1 always); wg 1: who steers can shoot too; wa 1: stepping up to the wheel while something comes takes it
 bv:196,ba:1.5,bd:1.9,br:52,br0:20,bs:.55,st:0,gv:46,gr:8,gk:0,wg:0,wa:1,
 // rush: how far off he starts at most, seconds from the warning until he is there, for how much of it at the end the lane lies still (s), his speed, how fast he turns after you (degrees a second), damage on deck and at the wheel, how far off her nose he may come and still be met by it (degrees), share of his health in his open mouth that turns him away (0: nothing does), runs in a row in the three moods, seconds he is out of breath after the last (dazed after the bow)
 rsX:1180,rsW:4.4,rsL:.9,rsV:500,rsT:2,rsD:2,rsH:1,rsB:32,rsF:.1,rs1:1,rs2:2,rs3:3,rsS:2.4,
 // over the side: 1 a rush throws those on deck into the water (0: only across the deck), how far out, how fast one swims, seconds to climb aboard, seconds until he is there, damage, share of his health that turns him away
 ov:1,ovX:180,ovV:104,ovC:.75,ovT:4,ovD:2,ovF:.05,
 // tail: warning of the first and of the next ones, half the band's width, damage on deck and in the wheelhouse, how far it throws you, how fast its mark follows you, slams in a row in the three moods, seconds it lies on the deck after the last
 tlW:1.5,tlN:1,tlB:34,tlD:1,tlI:1,tlP:70,tlF:62,tl1:1,tl2:2,tl3:3,tlS:1.9,
 // snatch: warning, half the length of the place he snaps at, how far it reaches in from the rail, how fast it follows you, damage when he has you and when he lets go, seconds he holds you, share of his health that makes him let go at once, snatches in a row in the three moods, seconds his jaws stay on the deck after a miss
 snW:1.7,snL:56,snR:74,snF:46,snD:1,snE:1,snH:1.5,snK:.03,sn1:1,sn2:1,sn3:2,snS:1.8,
 // leap: warning, half the band's width, damage, his speed, how fast the mark follows you, leaps in a row in the three moods, seconds he is winded after the last
 lpW:1.9,lpB:58,lpD:1,lpV:640,lpF:50,lp1:1,lp2:1,lp3:2,lpS:1.5,
 // from below: seconds his shadow follows the boat, how fast, seconds it stands still before he comes up, radius of its mark (he reaches half as far), damage on deck and at the wheel, seconds he stands there after a miss
 unT:3.6,unV:40,unL:.9,unR:132,unD:1,unH:1,unS:2.4,
 // he vanishes: seconds there is nothing to be seen or heard of him, up to so many more by chance, seconds the bubbles take to her, seconds the water boils where he will come up, damage on deck (and overboard) and in the wheelhouse, seconds he is dazed when he has missed her, seconds between two of these at least (0: he never does it)
 dpQ:5,dpR:4,dpB:2,dpW:1.35,dpD:2,dpH:1,dpS:3.4,dpC:42,
 // wave: warning (s) until it reaches the boat, its speed, how far off the bow it may come (degrees), damage outside and in the wheelhouse, how far it throws you, waves in a row in the three moods
 wvW:3.3,wvV:390,wvA:44,wvD:1,wvI:0,wvP:120,wv1:1,wv2:1,wv3:2,
 // the swimming dead: how many in the three moods, how many more for each further player, most at a time, how fast they swim, their health (× that of the wave: they are soaked)
 cr1:0,cr2:0,cr3:1,crP:1,crM:9,crV:84,crH:.35,
 // supplies: seconds between crates, how near the boat must pass, chance of a heart in one; George digs ammunition out of the bathtub at the latest every … seconds when somebody runs low, and a sandwich (a heart) for somebody nearly dead, at most every hT seconds
 spT:24,spR:75,spH:.4,amT:20,hT:15,
 // what drifts on the sea all round: how much of it (×: 1 = about 27 things in 3800 × 3800 px, 0: nothing)
 fl:1,
 // the way there: seconds of calm at least and at most; speed × of the scenes; marks on deck and water where an attack lands (1 on, 0 off); how much sea a PC and a phone see from top to bottom (px)
 ca0:9,ca1:24,sc:1,mk:1,vw:1280,vp:920};
