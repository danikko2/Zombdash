//# bosses/clawdera-numbers.js — CLWE: every number of the fight with Clawdera (map 26, Cinder Crown), on Game Balance's tab "Clawdera"; what they do: bosses/clawdera.js, how she looks: bosses/clawdera-draw.js, the scenes: bosses/clawdera-scene.js (Dec 25, 2026)
const CLWE={
 // her health: each of the three bars (one player, Medium), × for each bar, × on Hard; how much less a bar has after each life lost in it (share)
 hp:1500,h1:1,h2:.95,h3:1.15,hH:1.35,lK:.12,
 // what a hit counts: where the claw is stuck, or her soft side open; the limb this bar is about; anywhere else on her (the shell: nothing); how fast (px a second) somebody walks for whom the warnings are as long as written here: slower survivors get them longer in proportion; how much harder she hits somebody with more than 5 hearts (0 not, .5 with 10 hearts 1.4 ×, 1 twice)
 sx:1.7,sm:1,so:.45,fT:132,mxK:.5,
 // between attacks: how far her middle stays from the shore (px), and when she reaches out; how fast she walks in the three bars (px a second); seconds until the next attack, every warning × with each further bar
 nr:345,at:262,v1:240,v2:265,v3:250,g1:1.35,g2:1.05,g3:.8,wk:.94,
 // the big claw comes down: warning, warning of the next one in a row, how fast its shadow follows you (share of your own speed), reach, damage, how far it throws you, blows in a row in the first bar once she is hurt; seconds it sticks when it has hit nobody, when it has met a column, when it has hit somebody
 clW:1.2,clQ:.95,clF:.72,clR:84,clD:2,clP:70,clN:2,clS:2.4,clC:4.6,clO:.85,
 // it is dragged along the shore: warning, speed, how far at most, how far it reaches in from the shore, half its width, damage, how far it throws you, seconds it sticks at the column that stops it
 swW:1.35,swV:430,swL:640,swR:232,swB:44,swD:2,swP:80,swS:4,
 // she spits: warning, seconds in the air, seconds between two, how many in the three bars, reach, damage, share of them that burn on, for how long (s)
 spW:.9,spT:1.2,spG:.16,sp1:6,sp2:8,sp3:7,spR:44,spD:1,spB:.4,spF:4.5,
 // she lets herself drop: warning, how much of the shore on either side of you (px), how fast the wave runs in, how far the lee behind a column reaches (× its width), damage, how far it throws you, seconds she needs to get her breath back
 waW:2.6,waL:620,waV:520,waK:1.15,waD:2,waP:80,waS:1.9,
 // she dives: seconds one sees her flag go by, seconds there are only bubbles, warning where she comes up, how far in the claw strikes, half the lane's width, damage, seconds it sticks
 dvT:1.7,dvB:1.5,dvW:1.15,dvL:300,dvR:58,dvD:2,dvS:2.6,
 // the little ones: how many at once in the three bars, most at a time, their health, speed, damage, seconds between two broods, chance of ammunition or a heart from one
 br1:5,br2:6,br3:5,brM:10,brH:22,brV:104,brD:1,brC:22,brX:.16,
 // the small claw snaps: warning, warning of the next one, half the lane's width, how far in it reaches, damage, how many in a row, seconds the last one sticks, and in a column
 jbW:.85,jbQ:.62,jbR:25,jbL:330,jbD:1,jbN:4,jbS:2.7,jbC:4.2,
 // she throws what stands on her shell: warning, seconds in the air, reach, damage
 tsW:1.25,tsT:.9,tsR:70,tsD:2,
 // up on the crown herself: how high she stands on her legs there (px); she sits down on you: warning, how fast her shadow follows you (share of your own speed), reach, how far round a column one is safe, damage, how far it throws you, seconds her soft side is bare when she has sat on a column, and when not
 hi:188,siW:2.05,siF:.5,siR:135,siS:42,siD:2,siP:60,siC:4.6,siO:1.6,
 // she stamps: warning, reach of a foot, damage, how many
 stW:1.05,stR:62,stD:1,stN:5,
 // the crown breaks where she sat: half as long a stretch of it (px), how far from the gap it may be for all between to go too, seconds it glows at least, share of the ring that always stays, damage to whoever still stands on it (without the map's own)
 gdL:150,gdJ:250,gdT:2.4,gdM:.42,gdD:1,
 // supplies: a box of ammunition at the latest every … seconds when somebody runs low, a heart at the latest every … seconds when somebody is nearly dead; every bar that is gone fills everybody's hearts (1 on, 0 off)
 amT:15,hT:24,hB:1,
 // Zombie Pts for every bar broken (× the section's), besides those for the waves; speed × of the scenes; marks on the ground where an attack lands (1 on, 0 off); how much of the place a PC and a phone see from top to bottom (px); how far the picture leans towards her (share of the way)
 zp:120,sc:1,mk:1,vw:1240,vp:860,cam:.42};
const CLWEK=(k,b)=>+CLWE[k+b]||0;   // a number that has one value a bar: CLWEK('sp', 2)
