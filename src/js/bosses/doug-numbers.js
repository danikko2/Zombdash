//# bosses/doug-numbers.js — DUGE: every number of the foreman's fight (map 25, Overtime Quarry), on Game Balance's tab "Doug & Tiny"; what they do: bosses/doug.js, bosses/doug-moves.js, the scenes: bosses/doug-scene.js (Dec 25, 2026)
const DUGE={
 // her health: each of the three moods (one player, Medium), × for each mood, × on Hard; how much less a mood has after each life lost in it (share)
 hp:900,h1:.85,h2:1,h3:1.05,hH:1.3,lK:.12,
 // what a shot does (×): on her steel, on her steel when it explodes, on the hoses while her tool is stuck in the ground, while she has stalled
 st:.08,sb:.2,ho:.75,sx:1.6,
 // seconds until the next move in the three moods; every warning × with each further mood; how fast (px a second) somebody walks for whom the warnings are as long as written here: slower survivors get them longer in proportion;
 // how much harder she hits somebody with more than 5 hearts (0 not, .5: with 10 hearts 1.4 ×, 1 twice)
 g1:1.35,g2:1.0,g3:.7,wk:.95,fT:132,mxK:.5,
 // driving in the three moods (px a second), how fast she turns on the spot and how fast her house turns (radians a second), how far off she likes to stand (px)
 v1:62,v2:74,v3:88,tr:.95,w1:1.25,w2:1.45,w3:1.7,nr:265,
 // the bucket brought down: warning, warning of the next one in a row, reach of the blow, for how much of the warning the mark still follows (share), damage, how far it throws you, how many in a row in the first mood and later, seconds it is stuck afterwards (shoot the hoses)
 slW:1.1,slQ:.9,slR:70,slF:.3,slD:2,slP:84,sl1:1,sl2:2,slS:1.7,
 // a boulder: seconds she digs for it, seconds she aims, seconds in the air, reach, damage, how many may lie about; two in a row off the hammer: seconds between them
 dgT:1.15,dgA:.75,dgF:1.05,dgR:66,dgD:2,dgN:5,spG:.55,
 // the arm swung low round her: warning, seconds for the way round, how far round (degrees), from where to where (px from the ring; nearer than that one is under the arm), damage, how far it throws you; how often in the second mood
 swW:.95,swT:1.15,swA:215,sw0:258,sw1:384,swD:2,swP:120,sw2:2,
 // the ram: warning, warning of the second in a row, for how much of the warning she still turns after you (share), speed, how far at most, how far beyond you, half the lane's width, damage, how far it throws you, in a row in the three moods, seconds stalled by granite
 rmW:1.45,rmQ:1.1,rmF:.32,rmV:430,rmL:940,rmO:230,rmR:92,rmD:2,rmP:120,rm1:1,rm2:1,rm3:2,rmS:5.2,
 // she lifts herself on her tool and drops: warning, how far the shock reaches (px from the ring), damage, how long (s) somebody may stand at her tracks before she does it
 hpW:1.1,hpR:246,hpD:1,hpT:2.4,
 // the hammer: the star of cracks: warning, how many cracks, how fast they run (px a second), how far, how near one hits, damage, stars in a row in the second and third mood
 stW:1.15,stN:9,stV:460,stL:560,stR:17,stD:1,st2:1,st3:2,
 // the hammer pecks after you: how many times, warning of each, seconds between two, reach, damage, seconds it is stuck afterwards
 pkN:5,pkW:.95,pkG:.7,pkR:44,pkD:1,pkS:1.7,
 // the dump truck: warning where it comes down, speed as a plough, how fast she can turn with it at first (radians a second), seconds until she hardly can any more, seconds at most, half its width, damage; seconds stalled by granite; reach and damage of its bang
 trW:1.3,trV:240,trT:.28,trF:1.4,trL:4.2,trR:62,trD:2,trS:6,trB:120,
 // the block on its chain, round and round: seconds she gathers speed, seconds a round takes, how long, from where to where the ring grows (px), half its width, damage, warning before she lets it fly, reach where it lands
 whG:1.9,whP:2.05,whT:5.2,wh0:205,wh1:372,whR:46,whD:2,whW:.9,whB:88,
 // the block cast out like a hook: warning, for how much of it the mark still follows (share), how far, reach, damage, seconds until it is back
 caW:1.1,caF:.34,caL:560,caR:80,caD:2,caB:1.7,
 // a charge set off under her: seconds stalled, what it costs her (share of a mood); seconds until it can be set off again
 chS:6.5,chX:.12,chR:25,
 // the crew: how many at a time in the three moods, most at once, seconds between two groups, chance of a hard hat (it rings off one shot), their health and their speed × what a walker of this wave has
 cr1:2,cr2:2,cr3:2,crM:5,crG:18,crH:.8,crK:.6,crV:.85,
 // supplies: a box of ammunition at the latest every … seconds when somebody is short, a heart at the latest every … seconds when somebody is nearly dead; a mood that is over fills everybody's hearts (1 on, 0 off);
 // hearts that lie there when she has stalled and somebody is hurt
 amT:15,hT:26,hB:1,hG:1,
 // Zombie Pts for every mood of hers that is over (before the section's ×), on top of the waves; speed × of the scenes; marks on the ground where something lands (1 on, 0 off); how big the pit looks in the fight on a phone and on
 // a big screen (1: as everywhere else); how far the picture leans towards her (share of the way, 0: not at all)
 zp:120,sc:1,mk:1,pz:.62,bz:.92,cam:.34,
 // Doug among your survivors, his perk Blasting Licence: his own explosions reach and hurt × as much; his hard hat takes the first hit of every wave (1 on, 0 off)
 pkX:1.25,pkH:1};
const DUGB=(k,b)=>+DUGE[k+b]||0;   // a number that has one value a mood: DUGB('g', 2)
// the same numbers for Game Balance's tab (dev/balance-editor.js): [group, [[key, what it is, least, most, step], …]]
const DUGBAL=[
 ['Her health',[['hp','Health of a mood (one player, Medium; more with more players)',100,20000,20],['h1','× in the first mood (bucket)',.1,4,.05],['h2','× in the second mood (hammer)',.1,4,.05],['h3','× in the third mood (block)',.1,4,.05],['hH','× on Hard',.5,4,.05],['lK','Share less of it after each life lost in a mood',0,.5,.01],['st','Damage × of a shot on her steel',0,2,.01],['sb','Damage × of an explosion on her steel',0,2,.01],['ho','Damage × on the hoses while her tool is stuck',0,6,.05],['sx','Damage × while she has stalled',0,6,.05]]],
 ['Her pace',[['g1','Seconds between moves, first mood',0,10,.05],['g2','Seconds between moves, second mood',0,10,.05],['g3','Seconds between moves, third mood',0,10,.05],['wk','Every warning × with each further mood',.4,1.2,.01],['fT','Warnings are as long as written here for whoever walks this fast (px a second); slower survivors get longer ones',60,220,1],['mxK','More damage to survivors with many hearts (0 none, 1 in full proportion)',0,1,.05],['v1','Driving speed (px a second), first mood',10,400,2],['v2','Driving speed (px a second), second mood',10,400,2],['v3','Driving speed (px a second), third mood',10,400,2],['tr','How fast she turns on the spot (radians a second)',.1,4,.05],['w1','How fast her house turns, first mood (radians a second)',.2,6,.05],['w2','How fast her house turns, second mood',.2,6,.05],['w3','How fast her house turns, third mood',.2,6,.05],['nr','How far off she likes to stand (px)',160,700,5]]],
 ['The bucket comes down',[['slW','Warning (s)',.1,4,.02],['slQ','Warning of the next one in a row (s)',.1,4,.02],['slF','For how much of the warning the mark still follows (share)',0,1,.02],['slR','Reach (px)',20,260,2],['slD','Damage',0,12,.5],['slP','How far it throws you (px)',0,300,5],['sl1','Blows in a row, first mood',0,6,1],['sl2','Blows in a row, later',0,6,1],['slS','Seconds it is stuck afterwards',0,6,.05]]],
 ['Boulders',[['dgT','Seconds she digs for one',.2,6,.05],['dgA','Seconds she aims',.1,4,.02],['dgF','Seconds in the air',.2,4,.05],['dgR','Reach (px)',20,260,2],['dgD','Damage',0,12,.5],['dgN','How many may lie about',0,20,1],['spG','Two off the hammer: seconds between them',0,4,.05]]],
 ['The arm swung low',[['swW','Warning (s)',.1,4,.02],['swT','Seconds for the way round',.2,6,.05],['swA','How far round (degrees)',30,360,5],['sw0','From here on it hits (px from the middle of her ring; nearer one is under the arm)',160,400,2],['sw1','As far as it reaches (px)',200,500,2],['swD','Damage',0,12,.5],['swP','How far it throws you (px)',0,400,5],['sw2','Ways round in a row, second mood',0,6,1]]],
 ['The ram',[['rmW','Warning (s)',.1,5,.02],['rmQ','Warning of the next one in a row (s)',.1,5,.02],['rmF','For how much of the warning she still turns after you (share)',0,1,.02],['rmV','Speed (px a second)',60,1200,10],['rmL','How far at most (px)',100,1600,10],['rmO','How far beyond you (px)',0,800,10],['rmR','Half the width of her lane (px)',40,200,2],['rmD','Damage',0,12,.5],['rmP','How far it throws you (px)',0,400,5],['rm1','Rams in a row, first mood',0,6,1],['rm2','Rams in a row, second mood',0,6,1],['rm3','Rams in a row, third mood',0,6,1],['rmS','Seconds stalled by granite',0,15,.1]]],
 ['She drops herself',[['hpT','Seconds somebody may stand at her tracks before she does it',.2,30,.1],['hpW','Warning (s)',.1,4,.02],['hpR','How far the shock reaches (px from the middle of her ring)',100,600,2],['hpD','Damage',0,12,.5]]],
 ['The star of cracks',[['stW','Warning (s)',.1,4,.02],['stN','How many cracks',0,24,1],['stV','How fast they run (px a second)',60,1600,10],['stL','How far (px)',60,1400,10],['stR','How near one hits (px)',2,80,1],['stD','Damage',0,12,.5],['st2','Stars in a row, second mood',0,6,1],['st3','Stars in a row, third mood',0,6,1]]],
 ['The hammer pecks',[['pkN','How many times',1,20,1],['pkW','Warning of each (s)',.1,4,.02],['pkG','Seconds between two',.1,4,.02],['pkR','Reach (px)',10,200,1],['pkD','Damage',0,12,.5],['pkS','Seconds it is stuck afterwards',0,6,.05]]],
 ['The dump truck',[['trW','Warning where it comes down (s)',.2,5,.05],['trV','Speed as a plough (px a second)',40,800,5],['trT','How fast she can turn with it at first (radians a second)',0,4,.02],['trF','Seconds until she hardly can any more',.1,10,.05],['trL','Seconds at most',.5,15,.1],['trR','Half its width (px)',20,160,2],['trD','Damage',0,12,.5],['trS','Seconds stalled by granite',0,15,.1],['trB','Reach of its bang (px)',20,400,5]]],
 ['The block, round and round',[['whG','Seconds she gathers speed',.2,6,.05],['whP','Seconds a round takes',.6,8,.05],['whT','How long (s)',.5,20,.1],['wh0','How wide the ring is at first (px)',120,500,2],['wh1','How wide it gets (px)',120,600,2],['whR','Half the width of the block (px)',10,120,1],['whD','Damage',0,12,.5],['whW','Warning before she lets it fly (s)',.1,4,.02],['whB','Its reach where it lands (px)',20,300,2]]],
 ['The block, cast out',[['caW','Warning (s)',.1,4,.02],['caF','For how much of the warning the mark still follows (share)',0,1,.02],['caL','How far (px)',150,1000,10],['caR','Reach (px)',20,300,2],['caD','Damage',0,12,.5],['caB','Seconds until it is back',.3,8,.05]]],
 ['Blasting charges',[['chS','Seconds stalled by one set off under her',0,15,.1],['chX','What it costs her (share of a mood)',0,1,.01],['chR','Seconds until it can be set off again',1,300,1]]],
 ['The crew',[['cr1','How many at a time, first mood',0,20,1],['cr2','How many at a time, second mood',0,20,1],['cr3','How many at a time, third mood',0,20,1],['crM','Most at once',0,40,1],['crG','Seconds between two groups',1,200,1],['crH','Chance of a hard hat',0,1,.05],['crK','Their health × (a walker of this wave)',.05,4,.05],['crV','Their speed × (a walker of this wave)',.2,2,.05]]],
 ['Help',[['amT','A box of ammunition at the latest every … seconds when somebody is short',2,200,1],['hT','A heart at the latest every … seconds when somebody is nearly dead',2,300,1],['hB','A mood is over: all hearts back (1 yes, 0 no)',0,1,1],['hG','Hearts that lie there when she has stalled and somebody is hurt',0,6,1]]],
 ['Before and around it',[['zp','Zombie Pts for every mood that is over (before the section\'s ×)',0,5000,10],['sc','Speed × of the scenes',.4,3,.05],['mk','The ground shows where an attack lands (1 yes, 0 no)',0,1,1],['cam','How far the picture leans towards her (0 not at all)',0,.6,.02],['pz','On a phone: how big the pit looks in the fight (1 = as everywhere else)',.4,1,.02],['bz','On a big screen: how big the pit looks in the fight',.4,1,.02]]],
 ['Doug among your survivors',[['pkX','Blasting Licence: his explosions reach and hurt ×',1,3,.05],['pkH','His hard hat takes the first hit of every wave (1 yes, 0 no)',0,1,1]]]];
