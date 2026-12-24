//# bosses/kirk-numbers.js — every number of the last battle (KRKE), on Game Balance's tab "Kirk, the last battle"; what they do: bosses/kirk-fight.js, bosses/kirk-moves.js, the scenes: bosses/kirk-scene.js
// (Kirk as an ordinary survivor boss, on custom campaign maps, is another thing: SVS[7], bosses/survivors.js)
const KRKE={
 // his health: each of the four bars (one player, Medium), and × for each bar, × on Hard; how much less a bar has after each life lost in it (share); hit radius; damage × while he is stunned, and while he has thrown his mace; how fast (px a second) somebody walks for whom the warnings are as long as written here: slower survivors get them longer in proportion; how much harder he hits somebody with more than 5 hearts (0 not, .5 with 10 hearts 1.4 ×, 1 twice)
 hp:1900,h1:.85,h2:1,h3:1.05,h4:1,hH:1.3,lK:.12,hr:31,sx:1.6,mcS:1.25,fT:132,mxK:.5,
 // between attacks: how far off he keeps (px), his speed in the four bars (px a second), seconds until the next attack, every warning × with each further bar
 nr:215,v1:150,v2:165,v3:180,v4:195,g1:1.15,g2:.85,g3:.65,g4:.45,wk:.94,
 // mace swings: warning, warning of the next one in a row, reach, how wide (degrees), damage, how far it throws you, swings in a row in the four bars, seconds he is open afterwards
 clW:.72,clQ:.44,clR:112,clA:140,clD:2,clP:90,cl1:1,cl2:2,cl3:3,cl4:3,clS:1.0,
 // flight straight through everything: warning, warning of the next, speed, how far, half the lane's width, damage, flights in a row, seconds stunned by granite, seconds he is open afterwards
 rmW:.95,rmQ:.62,rmV:820,rmL:1050,rmR:34,rmD:2,rm1:1,rm2:2,rm3:2,rm4:3,rmS:3.2,rmT:.75,
 // up out of sight and down: seconds his shadow follows you, how fast (share of your own speed), seconds it stands still before he lands, reach, damage; how far the shock runs on in cracks (0: not at all) and in how many, dives in a row, seconds he is open
 dvF:1.5,dvV:.74,dvL:.8,dvR:84,dvD:2,dvX:250,dvN:6,dv1:1,dv2:1,dv3:2,dv4:2,dvS:1.05,
 // cars and whatever else stands about: how far he goes for one, seconds he holds it over his head, its health in his hands, seconds in the air, reach, damage, throws in a row, seconds stunned when it goes up in his hands, share of a bar that costs him
 caL:820,caT:1.35,caH:55,caF:.85,caR:86,caD:2,ca1:1,ca2:1,ca3:2,ca4:2,caS:2.8,caX:.05,
 // a car sent down the street, rolling: warning, speed, how far, half the lane's width, damage
 roW:1.0,roV:560,roL:1000,roR:48,roD:2,
 // the mace thrown: warning, speed, how far, seconds it hangs there, how near it hits, damage; it comes back to wherever he is by then
 mcW:.75,mcV:660,mcL:640,mcB:.4,mcR:27,mcD:2,
 // lightning: warning of a strike, reach, damage, volleys in the bars two to four, strikes in a volley, seconds between volleys
 stW:.95,stR:46,stD:1,st2:3,st3:4,st4:5,stK:8,stG:.62,
 // the blow on the ground: warning, how fast the cracks run, how far, how many, how near one hits, damage, blows in a row in bars three and four
 ckW:.85,ckV:470,ckL:640,ckN:8,ckR:15,ckD:1,ck3:2,ck4:3,
 // the open hand: warning, speed, how far he reaches, how near, seconds he holds you, damage to him that sets you free (share of a bar), damage when he throws you
 gbW:.7,gbV:640,gbL:340,gbR:24,gbH:2.6,gbK:.03,gbD:2,
 // the burning sky: seconds until it burns, how long, damage to whoever it sees, seconds until he can do it again
 snW:3.4,snT:1.1,snD:3,snC:38,
 // a roof torn off and thrown: warning (the mark), reach, damage
 rfW:2.3,rfR:138,rfD:3,
 // somebody indoors: seconds until he comes for the house, seconds it creaks at least (longer if the way out is longer), damage to whoever is still in it when it falls
 hsT:4.5,hsH:2.4,hsD:4,
 // the dead he calls up: how many in bars two to four, most at a time, seconds between two calls
 de2:6,de3:8,de4:9,deM:14,deC:24,
 // supplies: chance of ammunition in what he breaks, a box at the latest every … seconds, a heart at the latest every … seconds when somebody is nearly dead; every bar that is gone fills everybody's hearts (1 on, 0 off); hearts that lie there when he has run into granite and somebody is hurt
 amP:.12,amT:15,hT:26,hB:1,hG:1,
 // before the fight: seconds until he comes by himself, Scrap in everybody's bag out of the base's vault; Zombie Pts for every bar broken (before the section's ×; in place of the points for waves); speed × of the scenes; marks on the ground where an attack lands (1 on, 0 off); on a phone: how big the place looks in the fight (1: as everywhere else); how far the picture leans towards him (share of the way, 0: not at all)
 wkT:120,scr:9000,zp:200,sc:1,mk:1,pz:.8,cam:.32};
const KRKB=(k,b)=>+KRKE[k+b]||0;   // a number that has one value a bar: KRKB('rm', 2)
