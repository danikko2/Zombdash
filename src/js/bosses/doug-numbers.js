//# bosses/doug-numbers.js — DUGE: every number of the foreman's fight (map 25, Overtime Quarry), on Game Balance's tab "Doug & Tiny"; what they do: bosses/doug.js, bosses/doug-moves.js, the scenes: bosses/doug-scene.js (Dec 25, 2026)
const DUGE={
 // her health: each of the three moods (one player, Medium), × for each mood, × on Hard; how much less a mood has after each life lost in it (share)
 hp:1900,h1:.85,h2:1,h3:1.05,hH:1.3,lK:.12,
 // what a shot does (×): on her steel, on her steel when it explodes, on the hoses while her tool is stuck in the ground, while she has stalled
 st:.08,sb:.2,ho:.75,sx:1.6,
 // seconds until the next move in the three moods; every warning × with each further mood; how fast (px a second) somebody walks for whom the warnings are as long as written here: slower survivors get them longer in proportion;
 // how much harder she hits somebody with more than 5 hearts (0 not, .5: with 10 hearts 1.4 ×, 1 twice)
 g1:1.35,g2:1.0,g3:.7,wk:.95,fT:132,mxK:.5,
 // driving in the three moods (px a second), how fast she turns on the spot and how fast her house turns (radians a second), how far off she likes to stand (px)
 v1:62,v2:74,v3:88,tr:.95,w1:1.25,w2:1.45,w3:1.7,nr:265,
 // the bucket brought down: warning, warning of the next one in a row, reach of the blow, damage, how far it throws you, how many in a row in the first mood and later, seconds it is stuck afterwards (shoot the hoses)
 slW:1.0,slQ:.74,slR:82,slD:2,slP:84,sl1:1,sl2:2,slS:1.7,
 // a boulder: seconds she digs for it, seconds she aims, seconds in the air, reach, damage, how many may lie about; two in a row off the hammer: seconds between them
 dgT:1.15,dgA:.75,dgF:1.05,dgR:66,dgD:2,dgN:5,spG:.55,
 // the arm swung low round her: warning, seconds for the way round, how far round (degrees), from where to where (px from the ring; nearer than that one is under the arm), damage, how far it throws you; how often in the second mood
 swW:.95,swT:1.15,swA:215,sw0:258,sw1:384,swD:2,swP:120,sw2:2,
 // the ram: warning, warning of the second in a row, speed, how far at most, how far beyond you, half the lane's width, damage, how far it throws you, in a row in the three moods, seconds stalled by granite
 rmW:1.25,rmQ:.85,rmV:430,rmL:940,rmO:230,rmR:92,rmD:2,rmP:120,rm1:1,rm2:1,rm3:2,rmS:5.2,
 // she lifts herself on her tool and drops: warning, how far the shock reaches (px from the ring), damage, how long (s) somebody may stand at her tracks before she does it
 hpW:1.1,hpR:246,hpD:1,hpT:2.4,
 // the hammer: the star of cracks: warning, how many cracks, how fast they run (px a second), how far, how near one hits, damage, stars in a row in the second and third mood
 stW:1.15,stN:9,stV:460,stL:560,stR:17,stD:1,st2:1,st3:2,
 // the hammer pecks after you: how many times, warning of each, seconds between two, reach, damage, seconds it is stuck afterwards
 pkN:5,pkW:.74,pkG:.6,pkR:50,pkD:1,pkS:1.7,
 // the dump truck: warning where it comes down, speed as a plough, how fast she can turn with it (radians a second), seconds at most, half its width, damage; seconds stalled by granite; reach and damage of its bang
 trW:1.3,trV:250,trT:.62,trL:4.2,trR:62,trD:2,trS:6,trB:120,
 // the block on its chain, round and round: seconds she gathers speed, seconds a round takes, how long, from where to where the ring grows (px), half its width, damage, warning before she lets it fly, reach where it lands
 whG:1.5,whP:2.05,whT:5.2,wh0:205,wh1:372,whR:46,whD:2,whW:.9,whB:88,
 // the block cast out like a hook: warning, how far, reach, damage, seconds until it is back
 caW:1.05,caL:560,caR:84,caD:2,caB:1.7,
 // a charge set off under her: seconds stalled, what it costs her (share of a mood); seconds until it can be set off again
 chS:6.5,chX:.12,chR:25,
 // the crew: how many at a time in the three moods, most at once, seconds between two groups, chance of a hard hat (it rings off one shot)
 cr1:2,cr2:3,cr3:3,crM:7,crG:15,crH:.8,
 // supplies: a box of ammunition at the latest every … seconds when somebody is short, a heart at the latest every … seconds when somebody is nearly dead; a mood that is over fills everybody's hearts (1 on, 0 off);
 // hearts that lie there when she has stalled and somebody is hurt
 amT:15,hT:26,hB:1,hG:1,
 // Zombie Pts for every mood of hers that is over (before the section's ×), on top of the waves; speed × of the scenes; marks on the ground where something lands (1 on, 0 off); how big the pit looks in the fight on a phone and on
 // a big screen (1: as everywhere else); how far the picture leans towards her (share of the way, 0: not at all)
 zp:120,sc:1,mk:1,pz:.72,bz:.92,cam:.34,
 // Doug among your survivors, his perk Blasting Licence: his own explosions reach and hurt × as much; his hard hat takes the first hit of every wave (1 on, 0 off)
 pkX:1.25,pkH:1};
const DUGB=(k,b)=>+DUGE[k+b]||0;   // a number that has one value a mood: DUGB('g', 2)
