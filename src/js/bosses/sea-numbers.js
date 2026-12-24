//# bosses/sea-numbers.js — every number of the ocean fight with Gill (SEAC), on Game Balance's tab "Gill at sea"; what they do: bosses/sea.js, the boat: bosses/sea-boat.js
const SEAC={
 // Gill: health, the share of it more for each further player; second and third mood start at (share of health); how many things he does in each mood at least, however hard he is hit; from which second of the fight he tires, and how much more every hit counts for each minute after that (so weak guns get there too; his pauses grow by two thirds of it); how much less health he has after each life lost out here (share); seconds between attacks in each mood; damage × at an opening (mouth open, claw stuck), × on the back, tail and a claw that is not stuck;
 // hit radius of the head and of a hand (×: 1 as drawn)
 hp:1400,hpP:.95,p2:.67,p3:.34,nA:3,tT:90,tK:.7,lK:.25,g1:2,g2:1.5,g3:1.1,sx:1.6,sb:.6,hr:1,hc:1,
 // the boat: top speed (px a second), seconds to get there, seconds to lose it, how fast she turns (degrees a second) at speed and at rest, how much she slides sideways in a turn (seconds),
 // st 0: she turns where you push, 1: left and right are the rudder, up and down the throttle; George's own speed and turning when nobody steers, how often he does the right thing when it matters (0 never … 1 always)
 bv:172,ba:1.5,bd:1.9,br:52,br0:20,bs:.55,st:0,gv:62,gr:9,gk:.6,
 // claw: warning (s), radius on the deck, damage, damage in the wheelhouse when it comes down on its roof, seconds it sticks, how fast its mark follows you, how many in the three moods
 clW:1.6,clR:52,clD:1,clI:0,clS:2.6,clF:58,cl1:1,cl2:2,cl3:2,
 // bite: warning, the share of it after which the ring stops on the sea (until then it goes with the deck; with nobody at the wheel it always does), radius, damage, seconds its teeth are stuck in the deck, seconds of a mouthful of water
 btW:1.7,btL:.4,btR:64,btD:2,btS:2,btM:1.9,
 // wave: warning (s) from the slap to the boat, its speed, how far off the bow it may come (degrees), damage outside and in the wheelhouse, how far it throws you, waves in a row in the three moods
 wvW:3.3,wvV:330,wvA:44,wvD:1,wvI:0,wvP:120,wv1:1,wv2:1,wv3:2,
 // under: seconds his shadow follows the boat, how fast, seconds it stands still before he comes up, radius, damage, seconds he hangs there after a miss
 unT:2.5,unV:72,unL:.6,unR:138,unD:1,unS:2.8,
 // charge: how far off he starts, warning (s), for how much of it at the end the lane stands still (s), speed, how fast he turns after you (degrees a second), damage, passes in the three moods, seconds he hiccups after the last
 chX:980,chW:1.7,chL:.75,chV:390,chT:2,chD:1,ch2:1,ch3:2,chS:2.2,
 // jet: gargling (s), seconds it sweeps along the deck, half its width, damage, push, seconds his mouth stays open after it
 jtW:1.25,jtT:2.3,jtB:17,jtD:1,jtP:200,jtS:1.3,
 // tail: warning, half the band's width, damage, how far it throws you, tails in a row in the third mood
 tlW:1.25,tlB:28,tlD:1,tlP:70,tl3:2,
 // whirlpool: seconds, how far off its middle starts, its radius, pull (px a second at the rim), radius of the middle that hurts, damage of a bite there, bites until he spits her out
 whT:8.5,whX:410,whR:430,whF:118,whK:86,whD:1,whN:2,
 // the swimming dead: how many in the three moods, how many more for each further player, most at a time, how fast they swim, their health (× that of the wave: they are soaked)
 cr1:2,cr2:3,cr3:4,crP:2,crM:9,crV:84,crH:.55,
 // supplies: seconds between crates, how near the boat must pass, chance of a heart in one; George digs ammunition out of the bathtub at the latest every … seconds when somebody runs low, and a sandwich (a heart) for somebody nearly dead, at most every hT seconds
 spT:24,spR:75,spH:.4,amT:20,hT:10,
 // the way there: seconds of calm at least and at most; speed × of the scenes; marks on deck and water where an attack lands (1 on, 0 off); how much sea a PC and a phone see from top to bottom (px)
 ca0:9,ca1:24,sc:1,mk:1,vw:980,vp:740};
