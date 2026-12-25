//# bosses/panic-numbers.js — PNCE: every number of General Panic's fight (map 27, Iron Throat), on Game Balance's tab "General Panic"; what they do: bosses/panic-march.js (the companies), panic-moves.js (him), panic.js (the fight, its parts, the end) (Dec 25, 2026)
// Everything in this fight goes by the beat: the band plays it, the companies step on it, his orders and his blows fall on it. "Beats" below are beats of that music.
const PNCE={
 // beats a minute: the parade with one company, with two, with four; the General on foot; the last part
 b1:108,b2:116,b3:124,b4:116,b5:128,
 // the companies: how many in the three figures; men side by side and one behind the other; how far apart they stand (px); how far they march on a beat (px)
 f1:1,f2:2,f3:4,fx:4,fy:5,sp:33,st:56,
 // a man's health (× what any zombie has at that point of the raid), a standard bearer's (×); touched by a company: hearts, how far it throws you (px), seconds nothing else can hurt you
 mh:1,bh:6.5,tD:2,tK:74,tI:1.25,
 // the flag has fallen: share of the men who come for you (the others fall over at once), seconds until they do, most of them about at a time
 crK:.7,crW:1.5,crM:16,
 // whoever walks over a fallen flag raises it: how many of those who lie about get up and march behind him, how near they have to lie (px), seconds it lasts, seconds a flag lies there; what one of them takes off a standard bearer (share of his health; of the others each takes one with him)
 fN:12,fR:420,fT:10,fL:16,fB:.3,
 // orders: beats between the word and the step (one, two, four companies), one more of them on Easy, there and for every other warning (1 yes); beats they march at least and at most until the next order; every how manieth order is HOLD THE LINE (two companies, four); how much he cares for orders that leave you little room (the lower the more)
 l1:4,l2:3,l3:3,lE:1,o0:3,o1:7,h2:3,h3:3,tr:140,
 // HOLD THE LINE: beats from THE to the first volley, beats until the second (the other files), half the width of a bullet's lane (px), hearts
 vB:3,vG:2,vW:7,vD:2,
 // the General: his health in the second and the third part (one player, Medium; the campaign multiplies it as every boss's, by about 1.6 on this map), × on Hard, less of it after each life lost there (share), hit radius, damage × while he is open or jerks
 hp2:1200,hp3:860,hH:1.3,lK:.1,hr:34,sx:1.6,
 // medals: how much damage each takes (a harder shot takes several), how wide the armour covers him (degrees), share of a shot that gets through it
 mA:30,mW:150,mT:.12,
 // on foot: how far he walks on a beat (px), how near he likes it, eighths of a turn he manages in a beat, beats between two moves (from, to), beats somebody has to be behind him before he turns about
 gs:52,nr:150,tn:1,g0:1,g1:3,ab:3,
 // three cuts along a line: beats of warning, how far he goes with each (px), reach, how wide (degrees), hearts, beats his sabre sticks in the floor
 cW:3,cS:72,cR:80,cA:104,cD:2,cO:4,
 // ABOUT TURN: beats of warning, reach of the sabre all round, hearts
 aW:2,aR:96,aD:2,
 // ATTENTION: beats of warning, how far his voice carries, how wide (degrees), seconds one stands to attention
 mW2:3,mR:380,mA2:60,mS:.9,
 // a dozen grenades: how many side by side and one behind the other, how far apart (they lie on the crossings of the painted grid: the middle of a square is the safe place), reach, hearts, beats from the first mark to the first bang, beats between two rows
 nX:4,nY:3,nS:96,nR:42,nD:2,nW:4,nB:1,
 // the Riot Line: guards in it, beats between two of them at the least, most seconds one lasts
 rN:4,rC:60,rT:22,
 // the second shift: under which share of his health two companies march through at once instead of one; what each of the men who follow YOUR flag takes off the General when he runs into him
 pH:.55,fG:34,
 // MEDICS: at which share of his health he calls them (first, second time), how many come, share of his health and medals each gives back on a beat, how many beats at most; seconds he jerks when a pack goes off
 m1:.62,m2:.28,mM:2,mH:.018,mP:1,mB:8,mZ:3.4,
 // the last part: how far he leads his men on a beat (px), files and ranks behind him, hearts when he runs into you; beats between word and turn; how many beats he runs before he has to catch his breath, for how many
 lS:74,lX:3,lY:6,lD:2,lL:2,lR:28,lO:5,
 // the squares: beats a square glows before it goes up, beats between two waves of a pattern, beats between two patterns, hearts, half its side that hurts (px); share of his own men on such a square who fall with it
 qW:4,qG:3,qP:2,qD:2,qR:46,qM:.25,
 // the hall: beats between the parts, how big the place looks on a phone (1: as everywhere), Zombie Pts … none here (the raid pays); marks on the ground (1 on, 0 off); chance of ammunition from a man who falls, a box at the latest every … seconds, a heart at the latest every … seconds when somebody is nearly dead; every part that is over fills everybody's hearts (1 on)
 pz:.62,mk:1,amP:.05,amT:13,hT:24,hB:1};
// the numbers as they hold now: on Easy every warning is one beat longer (lE)
const PNCWK=['cW','aW','mW2','nW','qW','vB'],pncC=()=>{const E=PNC;if(!E)return PNCE;if(!E.C){E.C=PNCE;if(PNCE.lE>0&&DIF()==0){E.C=Object.assign({},PNCE);for(const k of PNCWK)E.C[k]=PNCE[k]+1}}return E.C};
const pncN=(k,i)=>+PNCE[k+i]||0;   // a number with one value for each figure: pncN('l', 2)
