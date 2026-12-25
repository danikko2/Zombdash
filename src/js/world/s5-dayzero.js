//# world/s5-dayzero.js — Day Zero (map 28), the laboratories under the volcano, first part: the plan of the whole place as tables (rooms, corridors, doors, glass: DZRR, DZRD, DZRG; the map file's script, the raid's plan and the looks all read these), its light, its floors, its walls and its glass (Dec 25, 2026)
//# Its functions and constants start with dzr / DZR. The map file is written by tools/gen/section5-dayzero.js, which reads the block between the two PLAN lines below as it stands: plain data there, nothing else.
//# The further parts: s5-dayzero-2.js the big rooms (cells, tanks, reactor, main laboratory) · -3 the cold store, the mail, the archive, the model · -4 what moves and glows. What happens where: raid/plan-dayzero.js.
const DZRID='builtin-dayzero';
//== PLAN
// Every room is its floor, [x0, y0, x1, y1]; the walls between them are DZRT thick, so two rooms that share a wall lie exactly DZRT apart.
// n: what the screen says when one first steps in (none: a corridor without a name) · w: its walls' look (DZRWL) · f: its floor's look (DZRFL)
const DZRT=12;
const DZRR={
 // ---- the clean floor
 lobby:{r:[110,150,810,620],n:'LIFT LOBBY',w:'lab',f:'white'},
 decon:{r:[822,250,1182,510],n:'DISINFECTION',w:'decon',f:'grate'},
 hall:{r:[1194,290,3838,470],n:'THE WHITE HALL',w:'lab',f:'white'},
 wardp:{r:[3470,482,3650,700],w:'lab',f:'white'},
 ward:{r:[3030,712,3838,1388],n:'THE WARD',w:'ward',f:'ward'},
 office:{r:[2620,1060,3018,1388],n:'DR. QUILL',w:'office',f:'wood'},
 // ---- how it was done
 mailp:{r:[1946,482,2086,700],w:'lab',f:'white'},
 mail:{r:[1358,712,2290,1388],n:'THE MAIL ROOM',w:'mail',f:'mail'},
 c3:{r:[2302,712,2442,2058],w:'worn',f:'worn'},
 archive:{r:[2454,712,2850,1040],n:'THE ARCHIVE',w:'archive',f:'lino'},
 letters:{r:[2862,712,3018,960],w:'office',f:'wood'},
 model:{r:[1358,1400,2290,2058],n:'THE MODEL ROOM',w:'cinema',f:'carpet'},
 staff:{r:[802,860,1194,1388],n:'STAFF ROOM',w:'staff',f:'staff'},
 wash:{r:[802,660,1194,848],n:'WASHROOM',w:'tile',f:'tile'},
 c4n:{r:[1206,482,1346,700],w:'lab',f:'white'},
 c4:{r:[1206,712,1346,2210],w:'worn',f:'worn'},
 // ---- what they kept
 c5:{r:[1346,2070,2948,2210],w:'worn',f:'worn'},
 cold:{r:[2454,1400,3250,2058],n:'THE COLD STORE',w:'cold',f:'cold'},
 coldcase:{r:[3262,1400,3640,1818],n:'COLD CASE',w:'cold',f:'ice'},
 c7:{r:[3262,1830,3838,1970],w:'quar',f:'worn'},
 c7b:{r:[3698,1970,3838,2210],w:'quar',f:'worn'},
 quar:{r:[2960,2222,3838,2790],n:'QUARANTINE',w:'quar',f:'quar'},
 obs:{r:[3420,2802,3838,3018],n:'OBSERVATION',w:'dark',f:'dark'},
 first:{r:[2960,2802,3408,3018],n:'THE FIRST PATIENT',w:'tile',f:'tile'},
 c8:{r:[2820,2222,2948,2960],w:'worn',f:'worn'},
 tanks:{r:[1480,2222,2808,2960],n:'THE TANK HALL',w:'tank',f:'tank'},
 // ---- what is under there
 c6:{r:[1206,2430,1468,2570],w:'cracked',f:'cracked'},
 react:{r:[110,1640,1194,2560],n:'REACTOR 3',w:'react',f:'react'},
 shop:{r:[600,2680,1000,3100],n:'WORKSHOP',w:'react',f:'steel'},
 c9:{r:[1012,2572,1152,3200],w:'broken',f:'broken'},
 source:{r:[700,3212,1500,4000],n:'THE SOURCE',w:'temple',f:'temple'},
 c10:{r:[1760,2972,1900,3488],w:'cracked',f:'cracked'},
 c11:{r:[1512,3500,2048,3640],w:'mixed',f:'mixed'},
 ante:{r:[2060,3240,2588,3760],n:'CLEAN ROOM',w:'lab',f:'white'},
 lab:{r:[2600,3030,3838,4000],n:'THE MAIN LABORATORY',w:'main',f:'main'},
 // ---- the way out
 tunnel:{r:[3850,1830,4010,3760],n:'SERVICE TUNNEL',w:'tunnel',f:'concrete'},
 pump:{r:[3652,1400,4010,1830],n:'PUMP ROOM',w:'tunnel',f:'concrete'},
 tunnel2:{r:[3850,290,4010,1400],w:'tunnel',f:'concrete'},
 brk:{r:[330,632,790,1628],n:'FLOOR TESTED FOR 40 PERSONS',w:'tunnel',f:'plates'},
 road:{r:[150,2572,470,4040],n:'THE ROAD OUT',w:'tunnel',f:'road'},
 fplink:{r:[482,3560,688,3700],w:'tunnel',f:'concrete'}
};
// the cells on both sides of the white hall: [x0, x1] of each, north and south
const DZRCN={x:1230,n:13,w:184,p:196,y0:128,y1:278},DZRCS={L:[[1358,1542],[1554,1738],[1750,1934],[2098,2282],[2294,2478],[2490,2674],[2686,2870],[2882,3066],[3078,3262],[3274,3458],[3662,3838]],y0:482,y1:632};
// doors: the hole in the wall [x0, y0, x1, y1], the kind of door (world/raid-doors.js) that stands in it, how it is at the start of the raid
const DZRD={
 lobbye:{r:[810,300,822,460],k:'rglass'},lobbys:{r:[464,620,656,632],k:'rshut'},
 decone:{r:[1182,300,1194,460],k:'rglass'},halle:{r:[3838,300,3850,460],k:'rblast'},
 c4nd:{r:[1228,700,1324,712],k:'rdoor'},maild:{r:[1968,700,2064,712],k:'rglass'},wardd:{r:[3480,700,3640,712],k:'rglass'},
 officed:{r:[3018,1180,3030,1276],k:'rdoor'},maile:{r:[2290,1160,2302,1256],k:'rdoor'},archd:{r:[2442,780,2454,876],k:'rdoor'},
 letterd:{r:[2850,800,2862,896],k:'shelf'},modele:{r:[2290,1500,2302,1596],k:'rdoor'},modelw:{r:[1346,1620,1358,1716],k:'rdoor'},
 staffe:{r:[1194,1240,1206,1336],k:'rdoor'},washd:{r:[1050,848,1146,860],k:'hole'},c3s:{r:[2324,2058,2420,2070],k:'rdoor'},colds:{r:[2540,2058,2636,2070],k:'rdoor'},
 coldcased:{r:[3250,1500,3262,1596],k:'rdoor'},colde:{r:[3250,1852,3262,1948],k:'rdoor'},quarn:{r:[3720,2210,3816,2222],k:'rglass'},
 quarw:{r:[2948,2440,2960,2536],k:'rglass'},c8n:{r:[2836,2210,2932,2222],k:'rdoor'},obsd:{r:[3560,2790,3656,2802],k:'rdoor'},
 tanke:{r:[2808,2560,2820,2720],k:'rblast'},tankw:{r:[1468,2420,1480,2580],k:'rblast'},
 r3e:{r:[1194,2452,1206,2548],k:'rdoor'},r3ne:{r:[1194,1700,1206,1796],k:'rdoor'},r3s:{r:[1034,2560,1130,2572],k:'rdoor'},
 r3n:{r:[448,1628,672,1640],k:'rblast'},r3sw:{r:[198,2560,422,2572],k:'rblast'},shopd:{r:[1000,2820,1012,2916],k:'rdoor'},
 sourced:{r:[1034,3200,1130,3212],k:'hole'},sourcee:{r:[1500,3522,1512,3618],k:'hole'},c10n:{r:[1782,2960,1878,2972],k:'rdoor'},c10s:{r:[1782,3488,1878,3500],k:'rdoor'},
 antew:{r:[2048,3522,2060,3618],k:'rglass'},labw:{r:[2588,3490,2600,3650],k:'rblast'},labe:{r:[3838,3490,3850,3650],k:'rblast'},
 fpw:{r:[470,3582,482,3678],k:'rdoor'},fpe:{r:[688,3582,700,3678],k:'rdoor'},gate:{r:[198,4040,422,4052],k:'rblast'}
};
//== END OF PLAN
