//# bosses/quill-numbers.js — QLLE: every number of Dr. Quill's fight (map 28, Day Zero), on Game Balance's tab "Dr. Quill"; what they do: bosses/quill.js (her mind, the needles, the cold), quill-moves.js (her moves), quill-scene.js (what is said and shown) (Dec 25, 2026)
const QLLE={
 // her health: a bar (one player, Medium), × for each of the three, × on Hard, share less of it after each life lost in it; how wide she is for a shot in her three sizes; damage × while she is frozen, × while she is open; how fast (px a second) somebody walks for whom the warnings are as long as written here (slower ones get them longer); how much harder she hits somebody with more than 5 hearts
 hp:2100,h1:.72,h2:1,h3:1.12,hH:1.3,lK:.1,r1:15,r2:29,r3:54,cx:2.3,ox:1.3,fT:132,mxK:.5,
 // her pace in the three sizes (px a second), seconds between two moves, every warning × with each further bar; warnings × on Easy and on Hard, her pace × on Easy and on Hard
 v1:255,v2:190,v3:132,g1:.62,g2:.58,g3:.62,wk:.95,w0:1.2,w2:.88,p0:.88,p2:1.12,
 // ----- the cold: seconds she stands frozen by a tank, how near the burst reaches (px), seconds the frost stays on the floor, how fast she is on it (×); how many tanks there are at least when a bar begins or starts over
 fzT:5,fzR:118,frT:16,frV:.55,tn1:2,tn2:3,tn3:3,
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
 // the next patient: how many are let out at once, below half of the bar, most of them about, seconds until she can call the next
 pa1:1,pa2:2,paM:4,paC:16,
 // ----- needles: how near one hits, damage, how near one that is stuck pricks, its damage, seconds they hum before they go back to her, how fast then, how many at a time, most of them stuck at a time
 ndR:7,ndD:1,stR:7,stD:1,hmW:1.15,hmV:440,hmN:44,ndM:100,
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
 crW:1.2,crV:540,crR:56,crD:2,crS:2.2,cr5:.5,cr6:.85,
 // needles from above: warning, reach of one, how many a volley, volleys, seconds between two, damage
 rnW:1.15,rnR:25,rnN:8,rnV:3,rnQ:.8,rnD:1,
 // what grows in from the walls: how far (px) at the start of her last bar, below two thirds, below one third; damage; how fast it grows (px a second)
 th1:52,th2:78,th3:100,thD:1,thV:26,
 // the very end: below this share of the bar she does not stop any more; what it grows back to, in how many seconds
 lsK:.10,lsH:.24,lsT:16,
 // ----- help: a box of ammunition at the latest every … seconds, a heart at the latest every … seconds for somebody nearly dead; every bar that is gone fills everybody's hearts (1 on, 0 off)
 amT:15,hT:24,hB:1,
 // speed × of the scenes; marks on the ground where an attack lands (1 on, 0 off); on a phone: how big the place looks in the fight; how far the picture leans towards her (0: not at all); pictures of her a second (her figure is drawn live; on a slow device two thirds of it)
 sc:1,mk:1,pz:.82,cam:.28,fps:24};
const QLLB_=(k,b)=>+QLLE[k+b]||0;   // a number that has one value a bar: QLLB_('v', 2)
// the rows of Game Balance's tab "Dr. Quill" (dev/balance-editor.js): [heading, [[key, words, least, most, step], …]]
const QLLBT=[
 ['Her health',[['hp','Health of a bar (one player, Medium; more with more players)',100,20000,20],['h1','× in the first bar (the doctor)',.1,4,.02],['h2','× in the second bar (the quills)',.1,4,.02],['h3','× in the third bar (on four arms)',.1,4,.02],['hH','× on Hard',.5,4,.05],['lK','Share less of it after each life lost in a bar',0,.5,.01],['r1','How wide she is for a shot (px), first bar',5,60,1],['r2','Second bar',5,90,1],['r3','Third bar',10,140,1],['cx','Damage × while she is frozen',.5,8,.1],['ox','Damage × while she only stands there after an attack',.5,5,.05],['mxK','How much harder she hits somebody with more than 5 hearts (0 not)',0,1,.05]]],
 ['Her pace',[['v1','Speed (px a second), first bar',40,700,5],['v2','Speed, second bar',40,700,5],['v3','Speed, third bar',40,700,2],['g1','Seconds between two attacks, first bar',0,10,.02],['g2','Seconds between two attacks, second bar',0,10,.02],['g3','Seconds between two attacks, third bar',0,10,.02],['wk','Every warning × with each further bar',.4,1.5,.01],['fT','Whoever walks slower than this (px a second) gets longer warnings',60,260,2],['w0','Warnings × on Easy',.5,3,.02],['w2','Warnings × on Hard',.3,2,.02],['p0','Her pace × on Easy',.3,2,.02],['p2','Her pace × on Hard',.3,2,.02]]],
 ['The cold',[['fzT','A cold tank: seconds she stands frozen',.5,30,.1],['fzR','How far the burst reaches (px)',20,400,2],['frT','Seconds the frost stays on the floor',0,120,1],['frV','How fast she is on it (×)',.1,1,.02],['tn1','Tanks there are at least when a bar begins or starts over, first bar',0,4,1],['tn2','Second bar',0,4,1],['tn3','Third bar',0,4,1],['cdT','The gun Cold Case: seconds of its breath until she freezes',.3,30,.1],['cdF','For how long (s)',.3,20,.1],['cdC','Seconds until that works again',0,120,1],['cdV','How slow it makes her on the way (×)',.1,1,.02]]],
 ['Syringes',[['syW','Warning (s)',.1,4,.02],['syQ','Warning of the second fan (s)',.1,4,.02],['syV','Speed',80,1200,5],['syA','Degrees between two',2,60,1],['sy1','Fans in a row',1,6,1],['sy2','Below half of the bar',1,6,1],['syD','Damage',0,12,.5],['syR','How near one hits (px)',2,40,1],['syS','Seconds she is open afterwards',0,6,.05]]],
 ['The big needle',[['luW','Warning (s)',.1,4,.02],['luV','Speed',150,1800,10],['luR','Half the width of the lane (px)',6,80,1],['luD','Damage',0,12,.5],['luS','Seconds it is stuck in the wall',0,8,.05]]],
 ['The nozzles in the floor',[['nzW','Warning (s)',.1,4,.02],['nzT','Seconds they blow',.1,4,.05],['nz1','Beats',1,20,1],['nz2','Beats when they go on by themselves',1,20,1],['nzA','Below this share of the bar they go on by themselves (0 never)',0,1,.05],['nzS','Their warnings × then',.5,4,.05],['nzR','Half the width of a row (px)',6,54,1],['nzD','Damage',0,12,.5]]],
 ['The surgeon\u2019s light',[['ltW','Warning (s)',.1,4,.02],['ltV','Seconds it runs along a line',.05,2,.02],['ltT','Seconds the line stays hot',.1,6,.05],['lt1','Patterns',1,12,1],['lt2','Below half of the bar',1,12,1],['ltO','How near to you the lines pass (px)',24,160,2],['ltG','How far apart rows of them are (px)',50,300,2],['ltR','How near one burns (px)',2,40,1],['ltD','Damage',0,12,.5]]],
 ['The next patient',[['pa1','How many at once',0,3,1],['pa2','Below half of the bar',0,3,1],['paM','Most of them about',0,20,1],['paC','Seconds until she can call the next',2,200,1]]],
 ['Needles',[['ndR','How near one in the air hits (px)',2,40,1],['ndD','Its damage',0,12,.5],['stR','How near one that is stuck pricks (px)',1,30,1],['stD','Its damage',0,12,.5],['hmW','They hum: seconds until they fly back to her',.2,6,.05],['hmV','How fast then',80,1200,10],['hmN','How many at a time',4,200,2],['ndM','Most of them stuck at a time',10,250,5]]],
 ['The umbrella: rings',[['rgW','Warning (s)',.1,4,.02],['rgN','Needles in a ring',8,120,1],['rgG','Gaps',1,12,1],['rgB','How wide a gap is (degrees)',8,90,1],['rgV','Speed',60,900,5],['rgL','How far they fly (px)',100,900,10],['rg2','Rings in a row, second bar',1,12,1],['rg3','Rings in a row, third bar',1,12,1],['rgQ','Seconds between two',.2,4,.02],['rgK','How far the gaps turn from ring to ring at most (degrees)',0,60,1],['rgS','Seconds she is open afterwards',0,6,.05]]],
 ['Her back turned: fans',[['fnW','Warning (s)',.1,4,.02],['fnN','Needles in a fan',1,40,1],['fnA','Degrees between two',2,45,1],['fnV','Speed',60,1200,5],['fn2','Fans in a row',1,12,1],['fnQ','Seconds between two',.1,4,.02],['fnS','Seconds she is open afterwards',0,6,.05]]],
 ['The ball',[['roW','Warning (s)',.1,4,.02],['roV','Speed',100,1500,10],['roR','Half its width (px)',10,90,1],['ro2','How often it comes off a wall',0,12,1],['roD','Damage',0,12,.5],['roS','Seconds she is dizzy',0,8,.05],['ro5','Below this share of the bar she rolls twice (0 never)',0,1,.05],['ro6','The second warning ×',.3,2,.05]]],
 ['A hand comes down',[['slW','Warning (s)',.1,4,.02],['slQ','Warning of the next one in a row (s)',.1,4,.02],['slR','Reach (px)',10,200,1],['slD','Damage',0,12,.5],['slN','How many in a row',1,12,1],['slL','How far her arms go (px)',100,900,10],['slS','Seconds she is open afterwards',0,6,.05]]],
 ['An arm along the floor',[['swW','Warning (s)',.1,4,.02],['swR','Reach (px)',80,500,5],['swT','Seconds it takes',.2,4,.05],['swA','How far round (degrees)',40,360,5],['swD','Damage',0,12,.5],['swS','Seconds she is open afterwards',0,6,.05]]],
 ['She throws a tank',[['tkW','Seconds she holds it over her head',.2,6,.05],['tkF','Seconds in the air',.2,4,.05],['tkR','Reach (px)',30,300,2],['tkD','Damage',0,12,.5],['tkN','It comes down this near to her (px): she freezes as well',0,400,5],['tkT','For how long (s)',.3,20,.1]]],
 ['She runs',[['crW','Warning (s)',.1,4,.02],['crV','Speed',100,1500,10],['crR','Half the width of the lane (px)',20,140,1],['crD','Damage',0,12,.5],['crS','Seconds at the wall',0,8,.05],['cr5','Below this share of the bar she comes twice (0 never)',0,1,.05],['cr6','The second warning ×',.3,2,.05]]],
 ['Needles from above',[['rnW','Warning (s)',.1,4,.02],['rnR','Reach of one (px)',6,90,1],['rnN','How many round everybody',2,24,1],['rnV','Volleys',1,12,1],['rnQ','Seconds between two',.1,4,.02],['rnD','Damage',0,12,.5]]],
 ['What grows in from the walls',[['th1','How far at the start of the last bar (px)',0,300,2],['th2','Below two thirds of it',0,300,2],['th3','Below one third',0,300,2],['thD','Damage',0,12,.5],['thV','How fast it grows (px a second)',2,300,2]]],
 ['The very end',[['lsK','Below this share of the last bar only the cold can end it',0,.6,.01],['lsH','What it grows back to (share)',0,1,.01],['lsT','In how many seconds',1,120,1]]],
 ['Help',[['amT','A box of ammunition at the latest every … seconds',2,200,1],['hT','A heart at the latest every … seconds when somebody is nearly dead',2,300,1],['hB','A bar gone: all hearts back (1 yes, 0 no)',0,1,1]]],
 ['Around it',[['sc','Speed × of the scenes',.4,3,.05],['mk','The ground shows where an attack lands (1 yes, 0 no)',0,1,1],['cam','How far the picture leans towards her (0 not at all)',0,.6,.02],['pz','On a phone: how big the place looks in the fight (1 as usual)',.5,1.2,.02],['fps','Pictures of her a second',8,60,1]]]];
