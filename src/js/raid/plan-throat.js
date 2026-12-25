//# raid/plan-throat.js — what happens where in Iron Throat (RAID['builtin-throat']): who stands in which room, which doors shut, where the next ones come from, the two reactors, the tasks in order, the voice (Dec 25, 2026)
//# The rooms themselves (IRTZ) come from tools/gen/throat-layout.js (raid/plan-throat-map.js, written by the map's script). What the words mean: raid/raid.js, and the project's RAID-FORMAT.
//# The order: dock > guard room > Broadway > side tunnel > mess hall > quarters > infirmary > recreation room (safe) > the Crossing > cable tunnel > REACTOR 1 > the Lung > motor pool > service road > pump station > REACTOR 2 > the great door >
//# radio room > war room > waiting room (safe) > the General > the lift. Off it: kit issue, kitchen, laundry, telephones, surface exit, "not a door", brig, dispatch office, firing range + armory, paymaster, boxing club, trophy room.
// the lift goes down while its fight is on (world/s5-throat-7.js lets the shaft run past)
const irtLiftRun=R=>{const e=R.EL.find(e=>e.id=='lift');return e&&e.st>=2?1:0};
// the rock behind the walls (irtsolid) is never drawn: the raid must not lay its dark over it either, or the steps under a slanted corner show
{const c0=raidCover;raidCover=function(){const V=HS&&HS.CM===IRTID?HS.PV:null;if(!V)return c0.apply(this,arguments);const W0=V.W;V.W=W0.filter(w=>w.s!='irtsolid');try{return c0.apply(this,arguments)}finally{V.W=W0}}}
RAIDGLS.add('irtglass');RAIDGLS.add('irtbars');RAIDGLS.add('irthatch');
RAID['builtin-throat']=(()=>{const deg=(L,a)=>L.map(p=>[p[0],p[1],a]),row=(x,y,n,dx,dy,a)=>Array.from({length:n},(_,i)=>[x+dx*i,y+dy*i,a]);
// (no harpies: a base has a ceiling)
// the mess hall: eight of the Night Shift on their feet between the tables. The middle aisle is the quiet way: 75 px and more from everybody
const SLEEP=[[1330,3376,200],[1110,3344,90],[800,3352,30],[980,3232,270],[694,3196,0],[930,2922,120],[1160,2920,60],[1296,2922,150]];
const QUAT=[[540,2700],[572,2700],[540,2736],[572,2736]];
return{
start:[420,3712,0],scrap:2500,w0:7,w1:15,next:28,
Z:Object.assign({},IRTZ,{dock:{...IRTZ.dock,seen:1,safe:1},out:{...IRTZ.out,seen:1},rec:{...IRTZ.rec,safe:1},wait:{...IRTZ.wait,safe:1},kiss:{...IRTZ.kiss,safe:1},
 motor:{...IRTZ.motor,from:['bws']},r1:{...IRTZ.r1,from:['cab1']},armo:{...IRTZ.armo,from:['motor']},kit:{...IRTZ.kit,from:['mess']},para:{...IRTZ.para,from:['war']},...Object.fromEntries([1,2,3,4,5,6].map(i=>['bc'+i,{...IRTZ['bc'+i],from:['brig']}]))}),
D:{gate0:{o:'gate0',st:'open',by:'none'},d1:{o:'d1',by:'in'},d2:{o:'d2',by:'guard'},dKis:{o:'dKis'},d3:{o:'d3'},d4:{o:'d4'},d5:{o:'d5'},dA:{o:'dA'},dB:{o:'dB'},dL:{o:'dL',by:'use',t:'OPEN THE LAUNDRY'},dI:{o:'dI',by:'quar'},dR:{o:'dR',by:'infi'},dR2:{o:'dR2'},
 dT:{o:'dT',by:'use',t:'OPEN THE FIRE DOOR'},r1n:{o:'r1n'},r1e:{o:'r1e',by:'r1',side:'r1'},r1q:{o:'r1q',by:'r1',side:'r1'},he:{o:'he',by:'r1'},great:{o:'great',by:'r1&r2',r:150},
 dbrig:{o:'dbrig',by:'use',t:'OPEN THE BRIG'},c1:{o:'c1',by:'none'},c2:{o:'c2',by:'none'},c3:{o:'c3',by:'none'},c4:{o:'c4',by:'none'},c5:{o:'c5',by:'none'},c6:{o:'c6',by:'none'},
 de2:{o:'de2'},dM:{o:'dM'},dMn:{o:'dMn',by:'motor'},dMs:{o:'dMs',by:'motor',side:'motor'},dMo:{o:'dMo',by:'motor'},dMr:{o:'dMr',by:'use',need:'motor',t:'OPEN THE FIRING RANGE'},dAr:{o:'dAr',by:'use',t:'OPEN THE ARMORY'},dPay:{o:'dPay',by:'use',t:'OPEN THE PAY OFFICE'},dGy:{o:'dGy',by:'use',t:'STEP INTO THE BOXING CLUB'},
 pe:{o:'pe'},dP:{o:'dP',by:'pump',side:'pump'},pn:{o:'pn',by:'pumps'},pr:{o:'pr',by:'pumps'},
 dRad:{o:'dRad'},dWar:{o:'dWar',by:'radio'},dWait:{o:'dWait',by:'war'},dGal:{o:'dGal',by:'use',t:'THIS SAYS PRIVATE'},dTr:{o:'dTr'},dPar:{o:'dPar',by:'called'},gW1:{o:'gW1',by:'none'},gW2:{o:'gW2',by:'none'},gE1:{o:'gE1',by:'none'},gE2:{o:'gE2',by:'none'},dL1:{o:'dL1',by:'boss'},dL2:{o:'dL2'}},
E:{
 // they had been waiting to be relieved since March
 guard:{on:'enter:guard',seal:['d1','d2'],w:[{z:[[0,14],[1,3]],at:'spread'},{z:[[0,7],[5,3]],at:'lockers',left:7},{z:[[1,6],[0,3]],at:'vents:vg1,vg2',left:4}],flag:'guard',scrap:300,go:'guard',done:'guard2'},
 bws:{on:'enter:bws',w:[{z:[[0,7]],at:[[1900,3620,0],[1960,3660,0],[2020,3560,90],[2070,3500,90],[2030,3420,90],[2080,3340,90],[2020,3260,90]],as:'patrol'},{z:[[1,5]],at:'vents:vb1,vb2',on:'near:2048,3300,150'}]},
 st:{on:'enter:st',w:[{z:[[5,4]],at:'spread',as:'eat'},{z:[[5,3]],at:'rise',on:'near:1656,3080,110'}],flag:'st',scrap:150},
 mess:{on:'enter:mess',wake:0,over:'enter:qs|enter:kit',w:SLEEP.map((p,i)=>({z:[[51,1]],at:[p],fix:1,...(i?{pre:1}:{})}))},
 kit:{on:'enter:kit',w:[{z:[[10,2],[0,3]],at:'spread',as:'eat'}],scrap:200},
 // (nothing that charges in here: the corridor is 120 px wide)
 qs:{on:'enter:qs',seal:['d5','dI'],zone:'qs',go:'barracks',w:[{z:[[0,5]],at:'door:dB'},{z:[[0,4],[1,3]],at:'door:dA',dt:7},{z:[[2,1],[1,3]],at:'door:dB',left:3}],flag:'quar',scrap:400},
 laun:{on:'enter:laun',w:[{z:[[55,1]],at:[[180,2480,0]],fix:1}],flag:'laun',scrap:250},
 infi:{on:'enter:infi',seal:['dI','dR'],w:[{z:[[0,9]],at:row(740,2420,9,36,0,0),as:'look'},{mb:[['brood',1]],at:[[1080,2260,180]],left:5},{z:[[1,6]],at:'vents:vi1,vi2',left:3}],flag:'infi',scrap:350},
 fake:{on:'near:2640,2724,150',w:[{z:[[1,7],[5,3]],at:'vents:vb3'},{el:[['burrow|crawler|jug',1]],at:'vents:vb3',dt:6}],flag:'fake',scrap:350},
 hub:{on:'enter:hub',w:[{z:[[0,8],[1,2]],at:'spread',as:'look'},{z:[[1,6]],at:'vents:vh1,vh2',left:4}],flag:'hub',scrap:250},
 cab2:{on:'enter:cab2',w:[{z:[[5,3],[1,2]],at:'vents:vc2,vc3'},{z:[[0,5]],at:'spread',as:'stand'}]},
 hub2:{on:'r1&in:hub',zone:'hub',w:[{z:[[1,8],[0,8],[2,1]],at:'vents:vh1,vh2'}]},
 surf:{on:'enter:surf',w:[{z:[[0,8]],at:row(2570,1790,8,30,0,270),as:'wall'}],scrap:150},
 brig:{on:'enter:brig',seal:['dbrig'],go:'brig',w:[{z:[[0,1]],at:[[2368,2250,0]]},{z:[[2,1]],at:[[2368,2410,0]],pre:1},{z:[[18,1]],at:[[2368,2570,0]],pre:1},{z:[[1,1]],at:[[2680,2250,180]],pre:1},{z:[[10,1]],at:[[2680,2410,180]],pre:1},{mb:[['bsk',2]],at:[[2680,2570,180]],dt:7},{z:[[1,8]],at:'door:dbrig',left:3}],flag:'brig',scrap:600},
 lung:{on:'enter:lung',w:[{z:[[0,7],[17,3]],at:'spread'},{z:[[2,1],[1,2]],at:'vents:vl2',on:'near:2964,2564,170'}],flag:'lung',scrap:350},
 // one after the other: a crusher, the first line of shields coming down the hall, a gunner behind them (all at once cost a simulated player 50 hearts)
 motor:{on:'enter:motor',seal:['dM','dMn'],go:'motor',w:[{z:[[0,10],[1,3]],at:'spread'},{mb:[['crusher',1]],at:[[2400,3330,0]],left:4},{z:[[52,4]],at:[[2250,3330,0]],left:1},{el:[['arty',1]],at:[[3140,3560,200]],left:2},{z:[[1,6],[0,4]],at:'vents:vm1,vm2,vm3,vm4',left:1}],flag:'motor',scrap:800},
 range:{on:'enter:range',w:[{z:[[52,3]],at:[[3900,3590,180]]},{z:[[3,3]],at:[[3930,3500,180],[3930,3600,180],[3930,3690,180]],pre:1}],flag:'range',scrap:300},
 armo:{on:'enter:armo',seal:['dAr'],w:[{z:[[52,7]],at:[[3480,3190,0]]},{mb:[['jug',3]],at:[[3540,3060,0]],left:4},{z:[[1,8]],at:'vents:va1,va2',left:4}],flag:'armo',scrap:900},
 pay:{on:'enter:pay',w:[{el:[['crawler',2]],at:'drop'},{z:[[2,2]],at:'rise',dt:3}],flag:'pay',scrap:1500},
 road1:{on:'enter:road1',w:[{z:[[52,3]],at:[[3560,2424,180]]},{z:[[1,6]],at:'vents:vs1,vs2',left:2}],flag:'road',scrap:250},
 gym:{on:'near:3672,2740,120',seal:['dGy'],zone:'gym',w:[{mb:[['bsk',2]],at:[[3760,2690,180]]},{z:[[0,14]],at:'hid',dt:9},{z:[[1,8]],at:'door:dGy',left:4}],flag:'gym',scrap:1200},
 pump:{on:'enter:pump',seal:['pe'],w:[{z:[[0,9],[10,3]],at:'spread'},{mb:[['crawler',1]],at:'hid',left:5},{z:[[55,2]],at:[[3000,1920,0],[3480,1920,180]],left:5},{z:[[1,6]],at:'vents:vp1,vp2',left:3}],flag:'pump',scrap:500},
 // the reactor's noise has woken one of the Night Shift
 hub3:{on:'r2&in:hub',zone:'hub',w:[{z:[[0,8],[1,6]],at:'vents:vh1,vh2'},{z:[[51,1]],at:[[2048,2270,270]],o:{sl:0},dt:5}]},
 radio:{on:'enter:radio',go:'',w:[{z:[[0,7],[3,2]],at:'spread',as:'wall',a:270},{mb:[['ovl',1]],at:[[1460,1600,0]],left:4},{z:[[1,6]],at:'vents:vo1',left:3}],flag:'radio1',scrap:400},
 war:{on:'enter:war',seal:['dWar'],w:[{z:[[0,9],[1,2]],at:'spread',as:'look',a:270},{mb:[['crusher|charger',2]],at:'hid',left:5},{z:[[53,1]],at:[[2900,1600,180]],left:6},{z:[[1,8],[0,4]],at:'vents:vo2,vo3',left:4}],flag:'war1',scrap:700},
 gal2:{on:'enter:gal2',w:[{z:[[52,3]],at:[[1128,620,90]]},{z:[[1,7]],at:'door:dGal',dt:5}],scrap:250},
 trop:{on:'enter:trop',seal:['dTr'],w:[{z:[[0,8],[2,2]],at:'spread',as:'look',a:0},{mb:[['ovl',3]],at:[[600,740,0]],left:6},{z:[[53,1],[1,8]],at:'vents:vt1,vt2',left:5}],flag:'trop',scrap:900},
 // they drop on from the shaft's walls while it goes down
 lift:{on:'lever',seal:['dL2'],go:'lift',w:[{z:[[1,6]],at:'drop',dt:3},{z:[[0,8],[5,3]],at:'drop',dt:12},{mb:[['crawler',1]],at:'drop',dt:12},{z:[[1,8]],at:'drop',dt:12}],flag:'lift',scrap:800}
},
H:{r1:{o:'cons1',at:[496,1878],z:'r1',n:'REACTOR 1',t:'START REACTOR 1',T:[50,58,72],seal:['r1n'],rush:{mix:{0:6,1:2},gap:1.7,max:14,at:'vents:vr1,vr2,vr3,vr4'},half:{el:[['jug',1]],at:'wall:126,1680'},alarm:['cab1','cab2','bww','hub'],flag:'r1',go:'r1go',mid:'r1mid',done:'r1done',scrap:700,cp:[[460,1910],[500,1910],[540,1910],[580,1900]]},
 r2:{o:'cons2',at:[3516,1474],z:'r2',n:'REACTOR 2',t:'START REACTOR 2',T:[60,72,85],need:'pumps',seal:['pn','pr'],rush:{mix:{0:5,1:3,2:1},gap:1.3,max:24,at:'vents:vq1,vq2,vq3,vq4'},w:[{t:.28,z:[[52,3]],at:'door:pr'}],half:{mb:[['charger',1]],el:[['ovl',1]],at:'door:pn'},alarm:['pump','road2','bwe'],flag:'r2',go:'r2go',done:'r2done',scrap:900,cp:[[3470,1490],[3510,1500],[3550,1500],[3590,1490]]}},
// checkpoints: before the Night Shift, the recreation room, (reactor 1), the service road, (reactor 2), Command, the waiting room, (the General): a lost life costs one hard room, never two
C:{qu:{z:'qn',at:QUAT,n:'THE QUARTERS'},st:{z:'st',at:[[1540,3290],[1576,3290],[1540,3320],[1576,3320]],n:'THE SIDE TUNNEL'},road:{z:'road1',at:[[3250,2560],[3280,2560],[3250,2596],[3280,2596]]},cmd:{z:'cmd',at:[[2030,1700],[2066,1700],[2030,1736],[2066,1736]]},rec:{z:'rec',at:[[1480,2330],[1516,2330],[1552,2330],[1588,2330]]},wait:{z:'wait',at:[[1900,1270],[1936,1270],[1972,1270],[2008,1270]]}},
J:[{t:'GET PAST THE GUARD ROOM',at:'door:d1',till:'guard'},{t:'FOLLOW BROADWAY',at:[2048,3090],till:'enter:st'},{t:'GO ROUND BY THE MESS HALL',at:'door:d3',till:'enter:mess'},{t:'WALK SOFTLY',at:'door:d5',till:'enter:qs'},{t:'GET THROUGH THE QUARTERS',at:'door:dI',till:'quar'},{t:'GO THROUGH THE INFIRMARY',at:'infi',till:'infi'},{t:'CATCH YOUR BREATH',at:'rec',till:'enter:bwn'},
 {t:'FIND REACTOR 1',at:'door:dT',till:'enter:r1'},{t:'START REACTOR 1',at:'r1',till:'r1'},{t:'THE EAST WING HAS POWER',at:'door:he',till:'enter:bwe'},{t:'GET THROUGH THE MOTOR POOL',at:'motor',till:'motor'},{t:'TAKE THE SERVICE ROAD',at:'pump',till:'enter:pump'},{t:'CLEAR THE PUMP STATION',at:'pump',till:'pump'},{t:'START THE PUMPS',at:[3244,1922],till:'pumps'},{t:'START REACTOR 2',at:'r2',till:'r2'},
 {t:'BOTH LAMPS BURN. THE GREAT DOOR',at:'door:great',till:'enter:cmd'},{t:'SMASH HIS AMPLIFIER',at:[1628,1452],till:'radio'},{t:'LOOK AT HIS MAP',at:[2690,1160],till:'war'},{t:'TAKE A NUMBER',at:'wait',till:'called'},{t:'THE GENERAL WILL SEE YOU NOW',at:'para',till:'boss'},{t:'TO THE LIFT',at:'lift',till:'enter:lift'},{t:'PULL THE LEVER',at:[3676,270],till:'lever'},{t:'GOING DOWN',till:'lift'}],
F:{1:{o:'file1'},2:{o:'file2'},3:{o:'file3'},4:{o:'file4'},5:{o:'file5'},6:{o:'file6'},7:{o:'file7'}},
V:{armo:{o:'case1',gun:19,e:'armo',need:'clear:armo'},trop:{o:'case2',gun:20,e:'trop',need:'clear:trop'}},
S:[{on:'any:',k:'start',dt:1.6},{on:'enter:bws',k:'hall',dt:1.5},{on:'enter:mess',k:'mess',dt:1},{on:'woke:mess',k:'messwake',now:1},{on:'enter:qs&!woke:mess',k:'messquiet',dt:.6},{on:'enter:kit',k:'kitchen',dt:1},{on:'enter:rec',k:'bench',dt:2},{on:'near:496,1846,190&!r1',k:'r1near'},{on:'case:armo',k:'vault1',dt:1.2},{on:'radio',k:'radio',dt:1.4},{on:'enter:war',k:'war',dt:1},{on:'war',k:'war2',dt:1},{on:'case:trop',k:'vault2',dt:1.2},{on:'called',k:'boss1',dt:.4},{on:'enter:l1',k:'lift',dt:1}],
// whoever crept past the Night Shift has it behind him for good: that door stays shut. Never without the checkpoint in the quarters: a lost life must not put anybody back on its other side
 A:[{on:'quar&enter:qn',do:R=>{if(!R.cp||!/^(qu|rec|r1|r2|road|cmd|wait|panic)$/.test(R.cp.id))raidCp(R,'qu',QUAT);raidDo(R,['shut:d5','lock:d5'])}},{on:'near:660,3712,150',do:['shut:gate0','shake:.35','say:shut']},{on:'near:660,3712,150',dt:3,do:'flag:in'},{on:'run:brig',dt:1.2,do:['open:c1','open:c4']},{on:'run:brig',dt:3,do:['open:c2','open:c5']},{on:'run:brig',dt:5,do:['open:c3','open:c6']},{on:'enter:wait&war',dt:3.5,do:'flag:called'},{on:'boss',dt:2.5,do:'open:gE1'}],
U:[{at:[3676,270],t:'PULL THE LEVER',on:'enter:lift',do:['flag:lever','shake:.35']},{at:[1090,2616],r:60,t:'TASTE THE SOUP',on:'enter:kit&!run:kit',do:()=>irtSoup()},{at:[1484,1880],r:70,t:'ANSWER THE PHONE',on:'enter:tele',do:'flag:phone'},{at:[3244,1922],t:'START THE PUMPS',on:'pump',do:['flag:pumps','shake:.3']},{at:[1628,1452],t:'SMASH THE AMPLIFIER',on:'enter:radio&radio1',do:['flag:radio','shake:.25']},{at:[2690,1160],r:110,t:'LOOK AT THE MAP',on:'war1',do:'flag:war'}],
B:{panic:{z:'para',on:'enter:para',seal:['dPar'],at:{hall:[1440,192,2656,1088],grid:[1472,208,96,12,9],stand:[2048,262,40],gates:{w1:'gW1',w2:'gW2',e1:'gE1',e2:'gE2'},south:'dPar',out:'dL1'},flag:'boss',scrap:1500,done:'boss1done'}},
end:'lift'}})();
