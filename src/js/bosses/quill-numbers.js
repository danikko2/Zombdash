//# bosses/quill-numbers.js — QLLE: every number of Dr. Quill's fight (map 28, Day Zero), on Game Balance's tab "Dr. Quill"; what they do: bosses/quill.js (her mind, the needles, the cold), quill-moves.js (her moves), quill-scene.js (what is said and shown) (Dec 25, 2026)
const QLLE={
 // her health: a bar (one player, Medium), × for each of the three, × on Hard, share less of it after each life lost in it; how wide she is for a shot in her three sizes; damage × while she is frozen, × while she is open; how fast (px a second) somebody walks for whom the warnings are as long as written here (slower ones get them longer); how much harder she hits somebody with more than 5 hearts
 hp:2100,h1:.72,h2:1,h3:1.12,hH:1.3,lK:.1,r1:15,r2:29,r3:54,cx:2.3,ox:1.3,fT:132,mxK:.5,
 // her pace in the three sizes (px a second), seconds between two moves, every warning × with each further bar; warnings × on Easy and on Hard, her pace × on Easy and on Hard
 v1:255,v2:190,v3:132,g1:.62,g2:.58,g3:.5,wk:.95,w0:1.2,w2:.88,p0:.88,p2:1.12,
 // ----- the cold: seconds she stands frozen by a tank, how near the burst reaches (px), seconds the frost stays on the floor, how fast she is on it (×); how many tanks there are at least when a bar starts over
 fzT:5,fzR:118,frT:16,frV:.55,tn1:2,tn2:2,tn3:2,
 // the gun Cold Case: seconds of its breath until she freezes, for how long, seconds until that works again, how slow she gets on the way (×)
 cdT:4,cdF:2.6,cdC:14,cdV:.5,
 // ----- three syringes: warning, between two fans, speed, angle between two (degrees), fans in a row (above and below half of the bar), damage, how near one hits, seconds she is open afterwards
 syW:.8,syQ:.6,syV:330,syA:17,sy1:1,sy2:2,syD:1,syR:9,syS:.85,
 // the big one, straight at you: warning, speed, half the lane's width, damage, seconds it is stuck in the wall
 luW:1.05,luV:720,luR:20,luD:2,luS:1.7,
 // the nozzles: warning, seconds they blow, beats (above and below half of the bar), half the width of a row, damage; below this share of the bar they go on by themselves while she does something else, with warnings × this
 nzW:1,nzT:.55,nz1:4,nz2:6,nzR:25,nzD:1,nzA:.55,nzS:1.4,
 // the surgeon's light: warning, seconds it runs along a line, seconds the line stays hot, patterns, how near to you the lines pass, how far apart rows of them are, how near one burns, damage
 ltW:1.1,ltV:.24,ltT:.85,lt1:3,lt2:4,ltO:50,ltG:104,ltR:7,ltD:1,
 // the next patient: how many are let out at once, most of them about, seconds until she can call the next
 pa1:1,pa2:2,paM:4,paC:16,
 // ----- needles: how near one hits, damage, how near one that is stuck pricks, its damage, seconds they stand there, seconds they hum before they go back to her, how fast then, most of them stuck at a time
 ndR:7,ndD:1,stR:7,stD:1,ndT:1.5,hmW:1.15,hmV:440,ndM:120,
 // the umbrella: warning, needles in a ring, gaps, how wide a gap is (degrees), how fast they fly, how far, rings in the second and third bar, seconds between two, how far the gaps turn from ring to ring (degrees), seconds she is open afterwards
 rgW:1.15,rgN:46,rgG:4,rgB:34,rgV:270,rgL:400,rg2:3,rg3:3,rgQ:.82,rgK:13,rgS:1.1,
 // her back turned: warning, needles in a fan, degrees between two, speed, fans in a row, seconds between two, seconds she is open
 fnW:.85,fnN:7,fnA:14,fnV:350,fn2:3,fnQ:.62,fnS:.8,
 // the ball: warning, speed, half its width, bounces, damage, seconds she is dizzy; below this share of the bar she rolls twice, the second warning × this
 roW:1.35,roV:560,roR:40,ro2:3,roD:2,roS:1.5,ro5:.55,ro6:.8,
 // ----- on four arms. A hand comes down: warning, of the next one in a row, reach, damage, how many in a row, how far her arms go, seconds she is open
 slW:1.1,slQ:1,slR:50,slD:2,slN:3,slL:430,slS:1.1,
 // an arm along the floor, all round: warning, reach, seconds it takes, how far round (degrees), damage, seconds she is open
 swW:1.15,swR:230,swT:.8,swA:240,swD:2,swS:1.1,
 // a tank torn off and thrown: warning, seconds in the air, reach, damage; whoever stands this near to her gets her frozen as well (px), for how long
 tkW:1.5,tkF:.75,tkR:104,tkD:2,tkN:190,tkT:4.2,
 // she runs, and cannot stop: warning, speed, half the lane's width, damage, seconds at the wall; below this share of the bar she comes twice, the second warning × this
 crW:1.2,crV:540,crR:56,crD:2,crS:2,cr5:.5,cr6:.85,
 // needles from above: warning, reach of one, how many a volley, volleys, seconds between two, damage
 rnW:1.15,rnR:25,rnN:8,rnV:3,rnQ:.8,rnD:1,
 // what grows in from the walls: how far (px) at the start of her last bar, below two thirds, below one third; damage; how fast it grows (px a second)
 th1:52,th2:84,th3:112,thD:1,thV:26,
 // the very end: below this share of the bar she does not stop any more; what it grows back to, in how many seconds
 lsK:.10,lsH:.24,lsT:16,
 // ----- help: a box of ammunition at the latest every … seconds, a heart at the latest every … seconds for somebody nearly dead; every bar that is gone fills everybody's hearts (1 on, 0 off)
 amT:15,hT:24,hB:1,
 // speed × of the scenes; marks on the ground where an attack lands (1 on, 0 off); on a phone: how big the place looks in the fight; how far the picture leans towards her (0: not at all); pictures of her a second (her figure is drawn live; on a slow device two thirds of it)
 sc:1,mk:1,pz:.82,cam:.28,fps:24};
const QLLB_=(k,b)=>+QLLE[k+b]||0;   // a number that has one value a bar: QLLB_('v', 2)
