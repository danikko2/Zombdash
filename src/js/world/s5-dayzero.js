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
 wardp:{r:[3470,470,3650,700],w:'lab',f:'white'},
 ward:{r:[3030,712,3838,1388],n:'THE WARD',w:'ward',f:'ward'},
 office:{r:[2620,1064,3018,1388],n:'DR. QUILL',w:'office',f:'wood'},
 // ---- how it was done
 mailp:{r:[1946,470,2086,700],w:'lab',f:'white'},
 mail:{r:[1358,712,2290,1388],n:'THE MAIL ROOM',w:'mail',f:'mail'},
 c3:{r:[2302,712,2442,2058],w:'worn',f:'worn'},
 archive:{r:[2454,712,2850,1040],n:'THE ARCHIVE',w:'archive',f:'lino'},
 letters:{r:[2862,712,3018,960],w:'office',f:'wood'},
 model:{r:[1358,1400,2290,2058],n:'THE MODEL ROOM',w:'cinema',f:'carpet'},
 staff:{r:[802,860,1194,1388],n:'STAFF ROOM',w:'staff',f:'staff'},
 wash:{r:[802,660,1194,848],n:'WASHROOM',w:'tile',f:'tile'},
 c4n:{r:[1206,470,1346,700],w:'lab',f:'white'},
 c4:{r:[1206,712,1346,2210],w:'worn',f:'worn'},
 // ---- what they kept
 c5:{r:[1346,2070,2948,2210],w:'worn',f:'worn'},
 cold:{r:[2454,1400,3250,2058],n:'THE COLD STORE',w:'cold',f:'cold'},
 coldcase:{r:[3262,1400,3640,1818],n:'COLD CASE',w:'cold',f:'ice'},
 c7:{r:[3262,1830,3838,1970],w:'quar',f:'worn'},
 c7b:{r:[3698,1970,3838,2210],w:'quar',f:'worn'},
 quar:{r:[2960,2222,3838,2790],n:'QUARANTINE',w:'quar',f:'quar'},
 obs:{r:[3420,2802,3838,2926],n:'OBSERVATION',w:'dark',f:'dark'},
 first:{r:[2960,2802,3408,3018],n:'THE FIRST PATIENT',w:'tile',f:'tile'},
 c8:{r:[2820,2222,2948,2960],w:'worn',f:'worn'},
 tanks:{r:[1480,2222,2808,2960],n:'THE TANK HALL',w:'tank',f:'tank'},
 // ---- what is under there
 c6:{r:[1206,2414,1468,2586],w:'cracked',f:'cracked'},
 react:{r:[110,1640,1194,2560],n:'REACTOR 3',w:'react',f:'react'},
 shop:{r:[600,2680,1000,3100],n:'WORKSHOP',w:'react',f:'steel'},
 c9:{r:[1012,2572,1152,3200],w:'broken',f:'broken'},
 source:{r:[700,3212,1500,4000],n:'THE SOURCE',w:'temple',f:'temple'},
 c10:{r:[1760,2972,1900,3488],w:'cracked',f:'cracked'},
 c11:{r:[1512,3500,2048,3640],w:'mixed',f:'mixed'},
 ante:{r:[2060,3240,2588,3760],n:'CLEAN ROOM',w:'lab',f:'white'},
 lab:{r:[2600,3030,3838,4000],n:'THE MAIN LABORATORY',w:'main',f:'main'},
 // ---- the way out
 tunnel:{r:[3850,1818,4010,3760],n:'SERVICE TUNNEL',w:'tunnel',f:'concrete'},
 pump:{r:[3652,1400,4010,1818],n:'PUMP ROOM',w:'tunnel',f:'concrete'},
 tunnel2:{r:[3850,290,4010,1400],w:'tunnel',f:'concrete'},
 brk:{r:[330,632,790,1628],n:'FLOOR TESTED FOR 40 PERSONS',w:'tunnel',f:'plates'},
 road:{r:[150,2572,470,4040],n:'THE ROAD OUT',w:'tunnel',f:'road'},
 fplink:{r:[482,3560,688,3700],w:'tunnel',f:'concrete'},
 beyond:{r:[150,4052,470,4092],w:'tunnel',f:'road'}
};
// the cells on both sides of the white hall: [x0, x1] of each, north and south
const DZRCN={x:1230,n:13,w:184,p:196,y0:128,y1:278},DZRCS={L:[[1358,1542],[1554,1738],[1750,1934],[2098,2282],[2294,2478],[2490,2674],[2686,2870],[2882,3066],[3078,3262],[3274,3458],[3662,3838]],y0:482,y1:632};
// the three patients' cells in the north wall of the main laboratory
const DZRCP={L:[[3470,3560],[3572,3662],[3674,3764]],y0:2938,y1:3018};
// doors: the hole in the wall [x0, y0, x1, y1], the kind of door (world/raid-doors.js) that stands in it, how it is at the start of the raid
const DZRD={
 lobbye:{r:[810,300,822,460],k:'rglass2'},lobbys:{r:[464,620,656,632],k:'rshut2'},
 decone:{r:[1182,300,1194,460],k:'rglass2'},halle:{r:[3838,300,3850,460],k:'rblast'},
 c4nd:{r:[1228,700,1324,712],k:'rdoor'},maild:{r:[1968,700,2064,712],k:'rglass'},wardd:{r:[3480,700,3640,712],k:'rglass2'},
 officed:{r:[3018,1180,3030,1276],k:'rdoor'},maile:{r:[2290,1160,2302,1256],k:'rdoor'},archd:{r:[2442,780,2454,876],k:'rdoor'},
 letterd:{r:[2850,800,2862,896],k:'shelf'},modele:{r:[2290,1500,2302,1596],k:'rdoor'},modelw:{r:[1346,1620,1358,1716],k:'rdoor'},
 staffe:{r:[1194,1240,1206,1336],k:'rdoor'},washd:{r:[822,848,918,860],k:'hole'},c3s:{r:[2324,2058,2420,2070],k:'rdoor'},colds:{r:[2540,2058,2636,2070],k:'rdoor'},
 coldcased:{r:[3250,1500,3262,1596],k:'rdoor'},colde:{r:[3250,1852,3262,1948],k:'rdoor'},quarn:{r:[3720,2210,3816,2222],k:'rglass'},
 quarw:{r:[2948,2440,2960,2536],k:'rglass'},c8n:{r:[2836,2210,2932,2222],k:'rdoor'},obsd:{r:[3560,2790,3656,2802],k:'rdoor'},
 tanke:{r:[2808,2560,2820,2720],k:'rblast'},tankw:{r:[1468,2420,1480,2580],k:'rblast'},
 r3e:{r:[1194,2452,1206,2548],k:'rdoor'},r3ne:{r:[1194,1700,1206,1796],k:'rdoor'},r3s:{r:[1034,2560,1130,2572],k:'rdoor'},
 r3n:{r:[448,1628,672,1640],k:'rblast2'},r3sw:{r:[198,2560,422,2572],k:'rblast2'},shopd:{r:[1000,2820,1012,2916],k:'rdoor'},
 sourced:{r:[1034,3200,1130,3212],k:'hole'},sourcee:{r:[1500,3522,1512,3618],k:'hole'},c10n:{r:[1782,2960,1878,2972],k:'rdoor'},c10s:{r:[1782,3488,1878,3500],k:'rdoor'},
 antew:{r:[2048,3522,2060,3618],k:'rglass'},labw:{r:[2588,3490,2600,3650],k:'rblast'},labe:{r:[3838,3490,3850,3650],k:'rblast'},
 fpw:{r:[470,3582,482,3678],k:'rdoor'},fpe:{r:[688,3582,700,3678],k:'rdoor'},gate:{r:[198,4040,422,4052],k:'rblast2'}
};
// where a wall is glass: boxes in the walls (whoever stands on one side sees the other: DZRSEE says from which rooms a room is seen)
const DZRG=[
 [810,250,822,300],[810,460,822,510],[1182,250,1194,300],[1182,460,1194,510],
 // the corridor beside the tank hall: eight windows
 ...[0,1,2,3,4,5,6].map(i=>[1520+i*184,2210,1664+i*184,2222]),
 // lead glass into the reactor, the staff room's window, the mail room's, frost on the cold store's
 [1194,1880,1206,2160],[1194,940,1206,1140],[1346,860,1358,1100],[2442,1500,2454,1760],[2290,820,2302,1060],
 // the first patient, the main laboratory from above and from the clean room
 [3408,2802,3420,2926],[2588,3260,2600,3480],[2588,3660,2600,3740]
];
// the belts in the floor of the mail room: [x0, y0, x1, y1], which way they run; and the ice one slides on in the cold store: [x, y, rx, ry]
const DZRBL=[{r:[1444,846,1496,984],d:[0,1]},{r:[1444,984,1664,1036],d:[1,0]},{r:[1936,968,2212,1004],d:[1,0]},{r:[1936,1016,2212,1052],d:[1,0]},{r:[1772,1054,1824,1262],d:[0,1]}];
const DZRIC=[[2560,1960,78,46],[2660,1610,96,54],[2880,1480,88,40],[2990,1700,104,60],[3120,1880,92,52],[2820,1890,70,40]];
// the frozen in the cold store: where each one stands, [x, y, which way it looks]
const DZRFZ=(L=>{for(let j=0;j<5;j++)for(let i=0;i<7;i++){const x=2536+i*112+(j%2)*50,y=1492+j*108;if(x>3170||x<2700&&y>1880||x>3090&&y>1800)continue;L.push([x,y,60+(i*37+j*53)%70])}return L})([]);
// quarantine is a maze of glass: panes that stand in the room by themselves [x0, y0, x1, y1]
const DZRQG=[[3636,2222,3644,2606],[3420,2402,3428,2790],[3204,2222,3212,2606]];
// where it burns on the way out: [x, y, how big]; those in the hall one has to run round, the others stand in the cells
const DZRBRN=[[3610,322,1],[3390,442,1.1],[3130,320,1],[2890,442,1.15],[2640,320,1.05],[2400,444,1],[2140,320,1.1],[1900,442,1],[1650,320,1.15],[1400,442,1],[1130,300,.8],[900,470,.8],[720,300,1],[700,560,.9]];
// long corridors are two rooms for the raid, and have two lights: [0 across x | 1 across y, where]; the second half's zone ends in b
const DZRCUT={c3:[1,1390],c4:[1,1400],c5:[0,2140],tunnel:[1,2800]};
const DZRSEE={tanks:['c5','c8'],react:['c4'],mail:['mailp','c4','c3'],cold:['c3'],first:['obs'],lab:['ante'],decon:['lobby','hall'],staff:['c4'],quar:['c7b'],ward:['wardp'],ante:['c11']};
//== END OF PLAN
const dzrIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===DZRID&&!!HS.PV,dzrCan=()=>typeof hwCan=='function'?hwCan():typeof document!='undefined';
const dzrErr=[];   // what went wrong while building or drawing (the suite wants none)
const dzrSay=(w,e)=>{if(dzrErr.length<20)dzrErr.push(w+': '+(e&&e.message||e))};
const dzrTx=(k,w,h,f)=>whTx('dzr|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),dzrR=(a,b=0,c=0)=>pvHash(Math.round(a),Math.round(b),c+9101);
// (names inside functions: dzrT seconds, dzrMod a remainder that is never negative, dzrSm a soft step)
const dzrT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000,dzrMod=(a,n)=>((a%n)+n)%n,dzrSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const dzrRGB=(c,a=1)=>'rgba('+Math.min(255,c[0]|0)+','+Math.min(255,c[1]|0)+','+Math.min(255,c[2]|0)+','+a+')';
// ================= which room is where =================
// every floor there is: the rooms, the cells (n1 …, s1 …), the sills under the doors
const DZRC=[...Array.from({length:DZRCN.n},(_,i)=>({k:'n'+(i+1),r:[DZRCN.x+i*DZRCN.p,DZRCN.y0,DZRCN.x+i*DZRCN.p+DZRCN.w,DZRCN.y1],side:'n',n:i+1})),...DZRCS.L.map(([a,b],i)=>({k:'s'+(i+1),r:[a,DZRCS.y0,b,DZRCS.y1],side:'s',n:DZRCN.n+i+1})),...DZRCP.L.map(([a,b],i)=>({k:'p'+(i+1),r:[a,DZRCP.y0,b,DZRCP.y1],side:'n',n:'ABC'[i]}))];
const DZRF=[...Object.entries(DZRR).map(([k,q])=>({k,r:q.r,w:q.w,f:q.f})),...DZRC.map(c=>({k:c.k,r:c.r,w:'cell',f:'cell'}))],DZRFI=Object.fromEntries(DZRF.map(f=>[f.k,f]));
const DZRGR=(()=>{const G=new Map(),C=128;DZRF.forEach(f=>{for(let j=Math.floor(f.r[1]/C);j<=Math.floor(f.r[3]/C);j++)for(let i=Math.floor(f.r[0]/C);i<=Math.floor(f.r[2]/C);i++){const k=i+j*64;(G.get(k)||G.set(k,[]).get(k)).push(f)}});return G})();
// the floor at a point, m px beyond its edge counts too; null in a wall or the rock
const dzrAt=(x,y,m=0)=>{const L=DZRGR.get(Math.floor(x/128)+Math.floor(y/128)*64);if(L)for(const f of L)if(x>=f.r[0]-m&&x<f.r[2]+m&&y>=f.r[1]-m&&y<f.r[3]+m)return f;if(m>0)for(const f of DZRF)if(x>=f.r[0]-m&&x<f.r[2]+m&&y>=f.r[1]-m&&y<f.r[3]+m)return f;return null};
// ================= light =================
// The base has no day. Every room has a light of its own (DZRLT: red, green, blue; 255 is as painted), and it can change while the raid runs (dzrLv: a room's light is a state, not part of the map):
// even and white where the floors are clean, failing further down, red from below at the end.
CMLTI.daybelow={id:'daybelow',n:'Under the volcano',d:'No daylight: every room has a light of its own (Day Zero).',mul:'#15181f',lit:1,def:1};
const DZRLT={
 lobby:[238,245,248],decon:[206,232,236],hall:[242,248,250],cell:[226,230,220],wardp:[238,245,248],ward:[222,238,230],office:[122,98,70],
 mailp:[236,243,246],mail:[206,210,216],c3:[164,172,176],archive:[116,122,106],letters:[58,48,40],model:[128,142,148],staff:[236,214,170],wash:[206,218,220],c4n:[232,240,244],c4:[150,160,164],
 c5:[146,162,160],cold:[158,190,212],coldcase:[128,172,208],c7:[176,172,136],c7b:[170,166,128],quar:[208,204,164],obs:[44,50,62],first:[204,212,210],c8:[132,140,138],tanks:[84,126,106],
 c6:[94,92,84],react:[126,92,76],shop:[124,108,92],c9:[74,70,64],source:[92,112,112],c10:[66,70,68],c11:[104,108,100],ante:[232,240,244],lab:[136,150,158],
 tunnel:[74,66,58],pump:[82,70,58],tunnel2:[74,66,58],brk:[86,56,42],road:[74,72,68],fplink:[60,58,56],beyond:[255,248,232]
};
const DZRAMB=cmLtRGB('#15181f');
// what the lights of a room do now: DZS.L[room] = {k: how bright (1 as it is), c: another colour, f: 'on' | 'fault' (tubes that fail) | 'alarm' (red, turning) | 'off' | 'fire', t: since when}. Set by raid/plan-dayzero.js through dzrLight()
let DZS=null;
const dzrS=()=>DZS&&DZS.hs===HS?DZS:(DZS={hs:HS,L:{},t:0,ev:[]});
const dzrLight=(rooms,o)=>{const S_=dzrS();for(const k of [].concat(rooms))S_.L[k]=Object.assign({t:dzrT()},o)};
const DZRFA={c3:.5,c4:.4,c5:.45,archive:.35,mail:.25,quar:.5,c7:.4,c6:.8,c9:.8,c10:.7,shop:.4,c8:.3};   // rooms whose tubes fail from the start: how much of their light stutters
function dzrLv(k,t){const cell=/^[nsp]\d$|^[nsp]\d\d$/.test(k),S_=DZS&&DZS.hs===HS?DZS:null,q=S_&&(S_.L[k]||cell&&(k[0]=='p'?S_.L.lab:S_.L.cells)||(k=='lab'?0:S_.L.all))||null,b=DZRLT[cell?'cell':k]||[120,120,120],i=dzrMod(k.length*37+k.charCodeAt(0)*13+k.charCodeAt(k.length-1)*7,97);let c=b,m=1;
 const f=q&&q.f||(DZRFA[k]?'fault':'on'),amt=q&&q.f?(q.amt==null?.7:q.amt):DZRFA[k]||0;if(q&&q.c)c=q.c;if(q&&q.k!=null)m=q.k;
 if(f=='fault'){const P=4+i%5,u=(t+i*1.7)%P;if(u<.9){const h=dzrR(Math.floor(u*18),i,3);m*=h<.5?1-amt:1}else m*=1-amt*.10*(.5+.5*Math.sin(t*9+i))}
 else if(f=='alarm'){const u=.5+.5*Math.sin(t*3.6-i*.05);c=[70+130*u,20+16*u,16+10*u]}
 else if(f=='off')m*=.12;
 else if(f=='fire'){const u=.72+.16*Math.sin(t*9+i)+.12*Math.sin(t*17+i*2);c=[214*u,104*u,46*u]}
 return m==1?c:[c[0]*m,c[1]*m,c[2]*m]}
// lamps of a room: {x, y, r, c, i} added on top of its even light; they follow the room's state. dzrLamp() is asked by the pieces that give light (s5-dayzero-2.js …)
const dzrLampK=(s,t)=>{const S_=DZS&&DZS.hs===HS?DZS:null,q=S_&&(S_.L[s.rm]||S_.L.all);if(!q||s.keep)return 1;return q.f=='off'?.06:q.f=='alarm'?.25:q.k!=null?q.k:1};
{const n0=cmLtNow;cmLtNow=function(s,t,st){if(s.f!=='dzr')return n0(s,t,st);let k=dzrLampK(s,t);if(s.a=='flk')k*=.82+.18*Math.sin(t*11+(s.ph||0))*Math.sin(t*7.3+(s.ph||0)*1.7);else if(s.a=='pulse')k*=.72+.28*Math.sin(t*1.9+(s.ph||0));else if(s.a=='fault'){const u=(t+(s.ph||0)*3)%6.5;if(u<1)k*=dzrR(Math.floor(u*17),(s.ph||0)*99,5)<.5?.08:1}else if(s.a=='turn'){const u=.5+.5*Math.sin(t*4.4+(s.ph||0));k*=.25+.75*u}else if(typeof s.a=='function')k*=s.a(t);return k}}
// a room's even light on the ground, and what falls through its doors and its glass into the next
const DZRPT=(()=>{const L=[];const put=(r,o)=>{const hz=r[2]-r[0]>r[3]-r[1],mx=(r[0]+r[2])/2,my=(r[1]+r[3])/2,A=hz?dzrAt(mx,r[1]-3):dzrAt(r[0]-3,my),B=hz?dzrAt(mx,r[3]+3):dzrAt(r[2]+3,my);if(A&&B)L.push({r,hz,a:A.k,b:B.k,...o})};for(const k in DZRD)put(DZRD[k].r,{d:k});for(const r of DZRG)put(r,{});for(const c of DZRC)put(c.side=='n'?[c.r[0],c.r[3],c.r[2],c.r[3]+DZRT]:[c.r[0],c.r[1]-DZRT,c.r[2],c.r[1]],{cell:c.k});return L})();
const dzrFan=(G,D)=>{G.addColorStop(0,dzrRGB(D,.27));G.addColorStop(.35,dzrRGB(D,.16));G.addColorStop(.7,dzrRGB(D,.05));G.addColorStop(1,dzrRGB(D,0))};
// how far a door stands open, 0..1 (glass doors let light through when shut)
const dzrDoorOpen=k=>{const d=typeof raidDoor=='function'?raidDoor(k):null;return!d?1:d.K.gl?Math.max(.7,d.k):d.k};
function dzrRoomLt(q,s,k,n,L){const t=dzrT(),f=s.rf_,c=dzrLv(f.k,t),A=DZRAMB,d=[Math.max(0,c[0]-A[0]),Math.max(0,c[1]-A[1]),Math.max(0,c[2]-A[2])],r=f.r;q.fillStyle=dzrRGB(d);q.fillRect(r[0]-1,r[1]-1,r[2]-r[0]+2,r[3]-r[1]+2);
 for(const p of s.pt){const o=p.d?dzrDoorOpen(p.d):1;if(o<=.02)continue;const other=p.a==f.k?p.b:p.a,e=dzrLv(other,t),D=[0,1,2].map(i=>Math.max(0,c[i]-e[i])*.62*o);if(D[0]+D[1]+D[2]<20)continue;
  // (its light in the hole itself, then a fan that fades 120 px into the next room)
  const x=p.r,N=130,sg=p.a==f.k?1:-1;let G;q.fillStyle=dzrRGB(d);if(p.hz){const y0=sg>0?x[3]:x[1],y1=y0+sg*N;q.globalAlpha=.8;q.fillRect(x[0],x[1],x[2]-x[0],x[3]-x[1]);q.globalAlpha=1;G=q.createLinearGradient(0,y0,0,y1);dzrFan(G,D);q.fillStyle=G;for(const[a,b]of[[0,46],[5,30],[10,14],[16,-4]]){q.beginPath();q.moveTo(x[0]+a,y0);q.lineTo(x[2]-a,y0);q.lineTo(x[2]+b,y1);q.lineTo(x[0]-b,y1);q.fill()}}
  else{const x0=sg>0?x[2]:x[0],x1=x0+sg*N;q.globalAlpha=.8;q.fillRect(x[0],x[1],x[2]-x[0],x[3]-x[1]);q.globalAlpha=1;G=q.createLinearGradient(x0,0,x1,0);dzrFan(G,D);q.fillStyle=G;for(const[a,b]of[[0,46],[5,30],[10,14],[16,-4]]){q.beginPath();q.moveTo(x0,x[1]+a);q.lineTo(x0,x[3]-a);q.lineTo(x1,x[3]+b);q.lineTo(x1,x[1]-b);q.fill()}}}
 return null}
// the light on standing walls: the light map is the light on the ground, and a wall covers on the screen the ground behind it (kit-lighting.js, CMLWALL). Here every face gets the light at its own foot: its room's, and the lamps that reach it
function dzrFaceLamps(s){const L=HS.LT.L;if(s._dl&&s._dlL===L)return s._dl;s._dlL=L;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=hz?s.ax:s.ay,hi=hz?s.bx:s.by,n=Math.max(2,Math.min(7,Math.ceil(Math.abs(hi-lo)/52)+1)),P=[],W_=[];
 for(let i=0;i<n;i++){const u=lo+(hi-lo)*i/(n-1);P.push([(hz?u:s.ax)+s.nx*8,(hz?s.ay:u)+s.ny*8])}
 const f=dzrAt((s.ax+s.bx)/2+s.nx*9,(s.ay+s.by)/2+s.ny*9,3)||dzrAt((s.ax+s.bx)/2+s.nx*9,(s.ay+s.by)/2+s.ny*9,DZRT+6);for(const l of L){if(l.f!=='dzr')continue;if(f&&l.rm&&l.rm!==f.k)continue;let any=0;const w=P.map(p=>{const d=Math.hypot(l.x-p[0],l.y-p[1])/l.r,g=d>=1?0:(d<.45?1-d*1.0:.55*(1-d)/.55);if(g>.02)any=1;return Math.max(0,g)});if(any)W_.push({l,w,C:cmLtRGB(l.c).map(x=>x+(255-x)*.35)})}
 return s._dl={f,hz,lo,hi,n,W:W_}}
// (a room whose light is out: not seen yet in a raid, raid-hud.js)
function dzrLitUp(k){const T=HS.LT;if(!T)return 1;if(T._dzL!==T.L){T._dzL=T.L;T._dzM=new Map();for(const s of T.L)if(s.rf_)T._dzM.set(s.rf_.k,(T._dzM.get(s.rf_.k)||[]).concat(s))}const L=T._dzM.get(k);return!L||L.some(s=>s.i>0)}
function dzrWallLight(q,k,amb,t){const V=HS.PV,pr=V&&V.PR;if(!V||!V.FS||!pr)return;const A=DZRAMB,poly=L=>{q.beginPath();q.moveTo(L[0][0],L[0][1]);for(let i=1;i<L.length;i++)q.lineTo(L[i][0],L[i][1]);q.closePath()},LV=new Map(),lv=k_=>{let c=LV.get(k_);if(!c)LV.set(k_,c=dzrLitUp(k_)?dzrLv(k_,t):A);return c},now=new Map();
 for(const f of V.FS){const w=f.w,al=w.al==null?1:w.al;if(w.s=='dzrrock'){if(!f.cap)continue;q.globalAlpha=al;q.fillStyle=amb;const a=pr(w.x0,w.y0,w.H),b=pr(w.x1,w.y1,w.H);q.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);continue}
  if(f.cap){let c=w._cl;if(!c){c=w._cl=[];for(const[x,y]of[[w.x0-6,(w.y0+w.y1)/2],[w.x1+6,(w.y0+w.y1)/2],[(w.x0+w.x1)/2,w.y0-6],[(w.x0+w.x1)/2,w.y1+6]]){const e=dzrAt(x,y);if(e&&!c.includes(e.k))c.push(e.k)}}let m=A;for(const e of c){const v=lv(e);if(v[0]+v[1]+v[2]>m[0]+m[1]+m[2])m=v}
   q.globalAlpha=al;q.fillStyle=dzrRGB([m[0]*.86+14,m[1]*.86+14,m[2]*.86+15]);const a=pr(w.x0,w.y0,w.H),b=pr(w.x1,w.y1,w.H);q.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);continue}
  const s=f.s,Z=dzrFaceLamps(s),b=Z.f?lv(Z.f.k):A,{hz,lo,hi,n}=Z,P=(u,h)=>hz?pr(u,s.ay,h):pr(s.ax,u,h),C=[];
  for(let i=0;i<n;i++){let r=b[0],g=b[1],e=b[2];for(const m of Z.W){if(!(m.w[i]>0))continue;let z=now.get(m.l);if(z==null)now.set(m.l,z=cmLtNow(m.l,t,0));const v=m.w[i]*Math.min(1,m.l.i*z*1.1);r+=v*m.C[0];g+=v*m.C[1];e+=v*m.C[2]}C.push([r,g,e])}
  poly([P(lo,0),P(hi,0),P(hi,w.H),P(lo,w.H)]);q.globalAlpha=al;if(!Z.W.length)q.fillStyle=dzrRGB(C[0]);else{const a=P(lo,50),d=P(hi,50),G=q.createLinearGradient(a[0],a[1],d[0],d[1]);C.forEach((c,i)=>G.addColorStop(i/(n-1),dzrRGB(c)));q.fillStyle=G}q.fill()}
 q.globalAlpha=1}
CMLWALL[DZRID]=dzrWallLight;
// ================= walls =================
cmAddWall({id:'dzrwall',n:'Laboratory wall (its look goes by the room it faces)',fl:0,f(g,x,y,w,h){kwOut(g,x,y,w,h,'#2a3238');g.fillStyle='#dfe7ea';g.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2))}});
cmAddWall({id:'dzrrock',n:'Solid rock (black from above)',fl:0,f(g,x,y,w,h){g.fillStyle='#0b0c10';g.fillRect(x,y,w,h)}});
cmAddTer({id:'dzrrock',n:'Dark rock (under everything)',cat:'ground',mc:'#0d0e12',f(g,x,y){g.fillStyle='#0b0c10';g.fillRect(x,y,32,32);for(let i=0;i<5;i++){g.fillStyle=i%2?'rgba(255,255,255,.02)':'rgba(0,0,0,.35)';g.fillRect(x+dzrR(x+i,y,1)*28,y+dzrR(x,y+i,2)*28,3+dzrR(i,x+y,3)*6,1+dzrR(i,y,4)*2)}}});
// The painters: L px of wall, 100 rows for its 100 px of height; lo: where it starts on the map (so that panels run on from one piece of wall to the next). R(colour, x, y, w, h)
const DZRST=['#5f6a5c','#69755f','#586357','#727c68','#647062'];
// old blocks: rows of uneven height, every block its own shade, light on its upper edge; moss (0..1) in the joints, a carved band under the top
function dzrStone(q,L,lo,R,o={}){const C=o.c||DZRST,H_=[24,20,26,30];let y=0,r=0;R('#2b302a',0,0,L,100);for(const h of H_){let x=Math.floor(lo/220)*220-lo-(r%2)*34,i=Math.floor(lo/220)*7;while(x<L){const w=38+dzrR(i,r,21)*46,u=dzrR(i,r,22),c=C[Math.floor(u*C.length)];if(x+w>0){R(c,x+1,y+1,w-2,h-2);R('rgba(236,240,214,.20)',x+1,y+1,w-2,2);R('rgba(236,240,214,.10)',x+1,y+1,2,h-2);R('rgba(8,12,10,.34)',x+1,y+h-4,w-2,3);R('rgba(8,12,10,.20)',x+w-4,y+1,3,h-2);for(let k=0;k<5;k++)R(k%2?'rgba(10,14,12,.20)':'rgba(230,236,210,.10)',x+4+dzrR(i,k,23)*(w-12),y+4+dzrR(r+k,i,24)*(h-9),3+dzrR(k,i,25)*7,1.6);
   if(u>.86){q.strokeStyle='rgba(6,10,8,.6)';q.lineWidth=1;q.beginPath();q.moveTo(x+w*.3,y+1);q.lineTo(x+w*.42,y+h*.5);q.lineTo(x+w*.34,y+h-2);q.stroke()}}x+=w;i++}
  y+=h;r++}
 if(o.band!==0){R('#3a4138',0,0,L,13);R('#79846e',0,1,L,2);for(let i=Math.floor(lo/22);i*22<lo+L;i++){const x=i*22-lo;R('#8a957c',x+3,4,14,1.6);R('#8a957c',x+3,4,1.6,7);R('#8a957c',x+7,7,10,1.6);R('#8a957c',x+15,4,1.6,4)}R('#20251f',0,12,L,1.4)}
 const M=o.moss==null?.5:o.moss;for(let i=0;i<L*M/5;i++){const u=dzrR(i+lo,3,26),v=dzrR(i,lo,27);R(v<.5?'rgba(74,110,58,.55)':'rgba(98,136,70,.45)',u*L,v<.6?70+dzrR(i,5,28)*28:dzrR(i,6,28)*70,3+dzrR(i,7,29)*8,1.5+dzrR(i,8,29)*3)}
 for(let i=0;i<L*M/26;i++){const x=dzrR(i+lo,9,30)*L;for(let k=0;k<4;k++)R('rgba(30,48,40,.22)',x+k,14+k*4,2,30+dzrR(i,k,31)*46)}}
// raw rock
function dzrRockW(q,L,lo,R,x0=0,x1=L){R('#3c3733',x0,0,x1-x0,100);for(let j=0;j<8;j++)for(let i=Math.floor((lo+x0)/22)-1;i*22<lo+x1;i++){const u=dzrR(i,j,41),v=dzrR(i,j,42),a=Math.max(x0,i*22-lo+(j%2)*10-4),w=Math.min(x1,i*22-lo+(j%2)*10-4+16+u*14)-a;if(w<2)continue;const y=j*13-3;R(['#4c4640','#57504a','#443f3a','#625a52'][v*4|0],a,y,w,12);R('rgba(255,232,206,.13)',a,y,w,2);R('rgba(8,6,8,.42)',a,y+10,w,3)}}
// white panels: b their colour, p how wide, st the stripe that says which wing it is, lo_ the colour of the lower half, wear 0..1
function dzrPanel(q,L,lo,R,o){const b=o.b||'#edf2f4',P=o.p||64,J=o.j||'rgba(92,116,128,.55)';R(b,0,0,L,100);if(o.lo_){R(o.lo_,0,52,L,48);R('rgba(255,255,255,.30)',0,52,L,1.4);R('rgba(30,44,52,.18)',0,50.6,L,1.4)}
 for(const[y,h,a]of[[34,18,.03],[52,20,.06],[72,28,.10]])R('rgba(52,78,92,'+a+')',0,y,L,h);
 for(let i=Math.floor(lo/P);i*P<lo+L;i++){const x=i*P-lo,u=dzrR(i,1,11),v=dzrR(i,2,11);if(u<.34)R('rgba(255,255,255,.34)',x+1,6,P-1,54);else if(u>.8)R('rgba(52,78,92,.05)',x+1,6,P-1,54);R(J,x,6,1,84);R('rgba(255,255,255,.75)',x+1,6,1,84);R('rgba(92,116,128,.42)',x+4,10,2,2);R('rgba(92,116,128,.42)',x+P-5,10,2,2);
  if(!o.plain){if(v<.07){R('#7d8d95',x+20,14,24,12);R('#c6d1d6',x+20,14,24,1.2);for(let k=0;k<4;k++)R('#36424a',x+22,16.4+k*2.3,20,1.2)}else if(v<.12){R('#c9d2d6',x+28,50,8,9);R('#5a666c',x+30,52,1.6,3);R('#5a666c',x+33,52,1.6,3)}else if(v<.15){R('#dfe6e9',x+26,40,11,15);R('#93a0a7',x+26,54,11,1);R('#3c474d',x+28,42,7,4);R('#e05a3c',x+30,49,3,3)}}}
 R(J.replace('.55','.30'),0,29,L,1);R('rgba(255,255,255,.7)',0,30,L,1);
 if(o.st){R(o.st,0,38,L,6);R('rgba(255,255,255,.55)',0,38,L,1.2);R('rgba(10,30,40,.20)',0,43,L,1)}
 // the light in the cove along the top, the rail trolleys bump against, the skirting
 R(o.cove||'#ffffff',0,0,L,4);R('rgba(92,116,128,.45)',0,4,L,1.2);
 if(o.rail!==0){R('rgba(30,48,58,.22)',0,66,L,3);R(o.rail||'#a9b6bc',0,60,L,6);R('rgba(255,255,255,.75)',0,60,L,1.6);R('rgba(40,56,64,.45)',0,65,L,1);for(let i=Math.floor(lo/64);i*64<lo+L;i++)R('#6f7d84',i*64-lo+30,60,3,8)}
 R(o.sk||'#8b999f',0,90,L,10);R('rgba(255,255,255,.55)',0,90,L,1.2);R('rgba(16,28,34,.45)',0,98.4,L,1.6);
 const w=o.wear||0;if(w>0){// drips from the ceiling, scratches, boot marks; a panel gone here and there, and what is behind it
  for(let i=Math.floor(lo/P);i*P<lo+L;i++){const x=i*P-lo,u=dzrR(i,5,12);if(u<w*.24){const h=30+dzrR(i,6,12)*20;R('#1c2226',x+2,7,P-3,h);for(let k=0;k<5;k++)R(['#6a4630','#38566a','#7a7f3c','#8c8f94','#3a3f44'][k],x+2,10+k*(h-8)/5,P-3,2.4);R('#4a555b',x+P*.4,7,4,h);R('rgba(0,0,0,.4)',x+2,7,P-3,3);R('#c9d2d5',x+1,6+h,P-2,2)}
   else if(u<w*.5){q.strokeStyle='rgba(40,50,56,.55)';q.lineWidth=1;q.beginPath();let a=x+10+dzrR(i,7,12)*40,b_=6;q.moveTo(a,b_);for(let k=0;k<5;k++){a+=(dzrR(i,k,13)-.5)*16;b_+=8+dzrR(k,i,13)*8;q.lineTo(a,b_)}q.stroke()}}
  for(let i=0;i<L*w/9;i++){const x=dzrR(i+lo,1,14)*L,h=10+dzrR(i,2,14)*52;R('rgba(112,84,48,'+(.05+.10*dzrR(i,3,14)).toFixed(3)+')',x,4,1.5+dzrR(i,4,14)*3,h)}
  for(let i=0;i<L*w/16;i++)R('rgba(26,30,34,.16)',dzrR(i+lo,5,14)*L,66+dzrR(i,6,14)*28,3+dzrR(i,7,14)*12,1.4);R('rgba(70,60,44,'+(.18*w).toFixed(3)+')',0,82,L,18)}}
// roots that came through the joints
function dzrRoots(q,L,lo,n,c='#4a3a2a'){for(let i=0;i<n;i++){let x=dzrR(i+lo,1,51)*L,y=-2;q.strokeStyle=i%2?c:pcSh(c,1.25);q.lineWidth=2.6-1.2*dzrR(i,2,51);q.beginPath();q.moveTo(x,y);const m=5+dzrR(i,3,51)*6;for(let k=0;k<m;k++){x+=(dzrR(i,k,52)-.5)*16;y+=7+dzrR(k,i,53)*9;q.lineTo(x,y);if(dzrR(i,k,54)<.3){q.lineTo(x+(dzrR(k,i,55)-.5)*22,y+9);q.moveTo(x,y)}}q.stroke()}}
const dzrTiles=(q,L,lo,R,w,h,C,g,o={})=>{R(g,0,0,L,100);for(let j=0;j*h<100;j++)for(let i=Math.floor(lo/w)-1;i*w<lo+L;i++){const x=i*w-lo+(o.bond&&j%2?w/2:0),u=dzrR(i,j,61);R(C[Math.floor(u*C.length)],x+.8,j*h+.8,w-1.4,h-1.4);R('rgba(255,255,255,.45)',x+.8,j*h+.8,w-1.4,1)}};
const DZRWL={
 lab:{rf:1,f:(q,L,lo,R)=>dzrPanel(q,L,lo,R,{st:'#3a8fd0'})},
 worn:{rf:.5,f:(q,L,lo,R)=>dzrPanel(q,L,lo,R,{b:'#dfe3df',st:'#5b8fae',wear:.55,cove:'#dfe6e4'})},
 cracked:{rf:.2,f:(q,L,lo,R)=>{dzrPanel(q,L,lo,R,{b:'#cfcfc4',st:'#6b8a94',wear:1,cove:'#b9bdb4'});dzrRoots(q,L,lo,L/70)}},
 broken:{rf:0,f:(q,L,lo,R)=>{dzrPanel(q,L,lo,R,{b:'#c2c0b2',st:'#6f8587',wear:1,cove:'#9a9c92'});for(let i=Math.floor(lo/64);i*64<lo+L;i++){const u=dzrR(i,1,71);if(u<.55){const x=i*64-lo,a=Math.max(0,x+1),b=Math.min(L,x+64);if(b-a>2){q.save();q.beginPath();q.moveTo(a,0);q.lineTo(b,0);q.lineTo(b,100);for(let k=8;k>=0;k--)q.lineTo(a+(b-a)*k/8,64+dzrR(i,k,72)*36);q.closePath();q.clip();dzrRockW(q,L,lo,R,a,b);q.restore()}}}dzrRoots(q,L,lo,L/34)}},
 decon:{rf:1,f:(q,L,lo,R)=>{dzrTiles(q,L,lo,R,16,12,['#eaf3f4','#f3f9f9','#e2eef0'],'#a9bec4');R('#ffffff',0,0,L,4);R('#1fa3b0',0,36,L,8);R('#7fdbe2',0,36,L,1.6);for(let i=Math.floor(lo/48);i*48<lo+L;i++){const x=i*48-lo+22;R('#6d7c83',x,16,6,9);R('#c9d5da',x,16,6,1.6);R('#29343a',x+1.6,24,2.8,3)}R('#7f9199',0,90,L,10);R('#d7e3e7',0,90,L,1.4)}},
 ward:{rf:1,f:(q,L,lo,R)=>dzrPanel(q,L,lo,R,{b:'#eaf1ea',lo_:'#b9d8c6',st:'#3d9b76',rail:'#c7b48e'})},
 office:{rf:0,f:(q,L,lo,R)=>{R('#c4b48c',0,0,L,100);for(let i=Math.floor(lo/16);i*16<lo+L;i++){const x=i*16-lo;R('#b9a87e',x,6,7,48);if(dzrMod(i,2)){R('#d9cba6',x+10,14+dzrMod(i,3)*13,3,5);R('#8d9a6a',x+11,18+dzrMod(i,3)*13,1.4,5)}}R('#6e4a2c',0,0,L,6);R('#8f6440',0,0,L,1.6);R('#6e4a2c',0,54,L,46);R('#95683f',0,53,L,2.4);for(let i=Math.floor(lo/40);i*40<lo+L;i++){const x=i*40-lo+4;R('#543620',x,60,32,28);R('#7d5534',x+1.6,61.6,28.8,24.8);R('#94683f',x+1.6,61.6,28.8,1.4);R('#4a2f1b',x+1.6,85,28.8,1.4)}R('#4a2f1b',0,92,L,8)}},
 mail:{rf:.6,f:(q,L,lo,R)=>{dzrPanel(q,L,lo,R,{b:'#ebe7da',lo_:'#8397b0',st:'#d98a2c',rail:'#98a5ae',wear:.2})}},
 archive:{rf:.2,f:(q,L,lo,R)=>{R('#b7b59e',0,0,L,100);R('#cfcdb8',0,0,L,4);for(let i=0;i<L/3;i++)R(i%2?'rgba(255,255,240,.10)':'rgba(40,44,30,.07)',dzrR(i+lo,1,81)*L,dzrR(i,2,81)*54,4+dzrR(i,3,81)*9,2);R('#55675a',0,56,L,44);R('#7d9282',0,55,L,1.6);R('#31403a',0,93,L,7);for(let i=0;i<L/40;i++)R('rgba(60,52,34,.16)',dzrR(i+lo,4,81)*L,2,3,24+dzrR(i,5,81)*40)}},
 cinema:{rf:0,f:(q,L,lo,R)=>{R('#25424b',0,0,L,100);for(let i=Math.floor(lo/56);i*56<lo+L;i++){const x=i*56-lo;R('#2f5560',x+6,9,44,58);R('#3b6772',x+6,9,44,1.6);for(let k=0;k<6;k++)R('rgba(255,255,255,.035)',x+6+k*7.4,9,3,58);R('#4e3322',x-3,0,8,100);R('#6d4a32',x-3,0,2,100)}R('#4e3322',0,0,L,7);R('#c39a4a',0,7,L,1.6);R('#4e3322',0,68,L,32);R('#c39a4a',0,67,L,1.6);R('#6d4a32',0,69,L,1.6);for(let i=Math.floor(lo/56);i*56<lo+L;i++)R('#3d2718',i*56-lo+8,75,40,17);R('#23160e',0,94,L,6)}},
 staff:{rf:.4,f:(q,L,lo,R)=>{R('#efe2c0',0,0,L,100);R('#fff6de',0,0,L,4);for(let i=0;i<L/7;i++)R('rgba(120,90,40,.05)',dzrR(i+lo,1,83)*L,6+dzrR(i,2,83)*46,5+dzrR(i,3,83)*12,2);for(let j=0;j<4;j++)for(let i=Math.floor(lo/14)-1;i*14<lo+L;i++){const x=i*14-lo+(j%2)*7;R(['#d59a55','#cf9048','#dca564'][Math.floor(dzrR(i,j,84)*3)],x+.6,57+j*9+.6,12.8,8);R('rgba(255,240,206,.4)',x+.6,57+j*9+.6,12.8,1)}R('#8a5a2c',0,54,L,3);R('#6f4722',0,93,L,7)}},
 tile:{rf:.8,f:(q,L,lo,R)=>{dzrTiles(q,L,lo,R,12,9,['#e6eceb','#eff4f2','#dfe7e6','#e6eceb'],'#a8b4b4',{bond:1});R('#4f9a8a',0,40,L,5);R('#8fd0c0',0,40,L,1.2);R('#ffffff',0,0,L,3);R('#7f8e8e',0,92,L,8);for(let i=0;i<L/30;i++)R('rgba(110,96,60,.13)',dzrR(i+lo,1,85)*L,3,2,30+dzrR(i,2,85)*50)}},
 cold:{rf:1,f:(q,L,lo,R)=>{R('#c6d3da',0,0,L,100);for(let i=Math.floor(lo/14);i*14<lo+L;i++){const x=i*14-lo;R('#dde8ee',x+1,0,6,100);R('#9db1bd',x+12,0,2,100)}for(let i=Math.floor(lo/126);i*126<lo+L;i++){R('#6d8798',i*126-lo,0,3,100);R('#eaf6fc',i*126-lo+3,0,1.4,100)}R('#7590a2',0,34,L,8);R('#dff0f8',0,34,L,1.4);R('#5c7688',0,88,L,12);R('#a9c4d4',0,88,L,1.6);for(let i=0;i<L/3;i++){const x=dzrR(i+lo,1,86)*L,h=4+dzrR(i,2,86)*17;R('rgba(244,252,255,.75)',x,0,3+dzrR(i,3,86)*6,h);R('rgba(244,252,255,.55)',dzrR(i+lo,4,86)*L,100-h*.9,4+dzrR(i,5,86)*8,h)}for(let i=0;i<L/22;i++){const x=dzrR(i+lo,6,86)*L,h=10+dzrR(i,7,86)*20;q.fillStyle='rgba(232,248,255,.9)';q.beginPath();q.moveTo(x,0);q.lineTo(x+5,0);q.lineTo(x+2.6,h);q.fill()}}},
 quar:{rf:.7,f:(q,L,lo,R)=>{dzrPanel(q,L,lo,R,{b:'#eeeede',rail:0,wear:.25,cove:'#fbfbe8'});R('#e9c22c',0,46,L,13);R('#fbe88a',0,46,L,1.4);for(let i=Math.floor(lo/18)-1;i*18<lo+L;i++){q.fillStyle='#25262a';q.beginPath();const x=i*18-lo;q.moveTo(x,59);q.lineTo(x+9,59);q.lineTo(x+17,46);q.lineTo(x+8,46);q.fill()}}},
 dark:{rf:0,f:(q,L,lo,R)=>{R('#343a46',0,0,L,100);for(let i=Math.floor(lo/40);i*40<lo+L;i++){const x=i*40-lo;R('#3f4654',x+2,6,36,40);R('#3f4654',x+2,49,36,40);R('#505868',x+2,6,36,1.4);R('#505868',x+2,49,36,1.4);for(let k=0;k<5;k++)R('rgba(0,0,0,.16)',x+6+k*7,8,2,36)}R('#1e222b',0,92,L,8)}},
 tank:{rf:1,f:(q,L,lo,R)=>{R('#3d4c4a',0,0,L,100);for(let i=Math.floor(lo/80);i*80<lo+L;i++){const x=i*80-lo,u=dzrR(i,1,87);R(u<.5?'#485957':'#43534f',x+2,6,76,82);R('#5d706c',x+2,6,76,1.6);R('#2a3634',x+77,6,2,82);for(const a of[7,71])for(const b of[11,46,82])R('#6f8581',x+a,b,2.4,2.4)}R('#a8f0cc',0,0,L,3);R('#5a6d69',0,20,L,6);R('#8aa39d',0,20,L,1.6);R('#2b3735',0,26,L,1.6);R('#5a6d69',0,29,L,4);R('#8aa39d',0,29,L,1.2);for(let i=Math.floor(lo/80);i*80<lo+L;i++)R('#24302e',i*80-lo+38,17,5,19);R('#3aa57a',0,54,L,4);R('#7fe6bc',0,54,L,1);R('#26312f',0,90,L,10);for(let i=0;i<L/14;i++)R('rgba(20,60,44,.20)',dzrR(i+lo,3,87)*L,34,2+dzrR(i,4,87)*3,20+dzrR(i,5,87)*44)}},
 react:{rf:.3,f:(q,L,lo,R)=>{R('#5c5650',0,0,L,100);for(let i=Math.floor(lo/96);i*96<lo+L;i++){const x=i*96-lo,u=dzrR(i,1,88);R(u<.5?'#6b645c':'#645e57',x+2,4,92,76);R('#8a8177',x+2,4,92,2);R('#3a3531',x+93,4,3,76);R('#3a3531',x+2,40,92,2);for(const a of[8,30,62,84])for(const b of[9,34,46,74])R('#93897d',x+a,b,3,3);if(u>.7){R('#2a2623',x+32,12,32,20);for(let k=0;k<4;k++)R('#7d7368',x+32,14+k*5,32,2)}}R('#e0a92a',0,80,L,13);for(let i=Math.floor(lo/22)-1;i*22<lo+L;i++){q.fillStyle='#211f1e';q.beginPath();const x=i*22-lo;q.moveTo(x,93);q.lineTo(x+11,93);q.lineTo(x+21,80);q.lineTo(x+10,80);q.fill()}R('#2c2825',0,93,L,7);for(let i=0;i<L/12;i++)R('rgba(120,58,24,.20)',dzrR(i+lo,3,88)*L,4+dzrR(i,4,88)*60,2+dzrR(i,5,88)*3,12+dzrR(i,6,88)*30)}},
 temple:{rf:.5,f:(q,L,lo,R)=>{dzrStone(q,L,lo,R,{moss:.7});dzrRoots(q,L,lo,L/90,'#54432e')}},
 mixed:{rf:.3,f:(q,L,lo,R)=>{dzrStone(q,L,lo,R,{moss:.5,band:0});for(let i=Math.floor(lo/64);i*64<lo+L;i++){const u=dzrR(i,1,89);if(u<.5){const x=i*64-lo,a=Math.max(0,x),b=Math.min(L,x+63);if(b-a>2){q.save();q.beginPath();q.rect(a,u<.25?0:26+dzrR(i,2,89)*20,b-a,100);q.clip();dzrPanel(q,L,lo,R,{b:'#dfe5e2',st:'#3a8fd0',wear:.5});q.restore();R('#8b999f',a,u<.25?0:26+dzrR(i,2,89)*20,b-a,2)}}}dzrRoots(q,L,lo,L/80)}},
 main:{rf:1,f:(q,L,lo,R)=>{dzrPanel(q,L,lo,R,{b:'#e9f0f2',st:'#25b7c4',plain:1,p:92});for(let i=Math.floor(lo/276);i*276<lo+L;i++){const x=i*276-lo,a=Math.max(0,x),b=Math.min(L,x+74);if(b-a>2){q.save();q.beginPath();q.rect(a,0,b-a,100);q.clip();dzrStone(q,L,lo,R,{moss:.25});q.restore();R('#a9b6bc',x-3,0,4,100);R('#a9b6bc',x+73,0,4,100);R('#ffffff',x-3,0,1.2,100);R('#ffffff',x+73,0,1.2,100)}}R('#8ff4ff',0,0,L,3)}},
 tunnel:{rf:0,f:(q,L,lo,R)=>{R('#7b766e',0,0,L,100);for(let i=0;i<L/2;i++)R(i%2?'rgba(255,250,240,.06)':'rgba(24,20,18,.08)',dzrR(i+lo,1,90)*L,dzrR(i,2,90)*98,4+dzrR(i,3,90)*12,2);for(let i=Math.floor(lo/128);i*128<lo+L;i++){R('rgba(20,18,18,.5)',i*128-lo,0,2,100);R('rgba(255,250,240,.14)',i*128-lo+2,0,1.4,100)}
   for(let i=0;i<L/34;i++)R('rgba(46,34,24,.16)',dzrR(i+lo,4,90)*L,2,4,40+dzrR(i,5,90)*58);// three pipes and a cable tray on their brackets
   for(const[y,h,c]of[[8,9,'#a4483a'],[20,7,'#6e7f86'],[30,5,'#8a7a3a']]){R('rgba(14,10,10,.35)',0,y+h,L,3);R(c,0,y,L,h);R(pcSh(c,1.35),0,y+1,L,h*.28);R(pcSh(c,.62),0,y+h*.76,L,h*.24)}for(let i=Math.floor(lo/64);i*64<lo+L;i++){const x=i*64-lo+20;R('#2c2c30',x,4,5,36);R('#64666c',x,4,1.6,36);if(dzrMod(i,3)==1){R('#c9a23a',x+20,5,9,15);R('#e8cf7a',x+20,5,9,2)}}R('#33353a',0,42,L,4);for(let k=0;k<3;k++)R(['#1c1d20','#7a2a22','#2a4a6a'][k],0,42.6+k,L,.9);R('#d8a828',0,66,L,7);for(let i=Math.floor(lo/20)-1;i*20<lo+L;i++){q.fillStyle='#232326';q.beginPath();const x=i*20-lo;q.moveTo(x,73);q.lineTo(x+10,73);q.lineTo(x+18,66);q.lineTo(x+8,66);q.fill()}R('rgba(20,16,14,.42)',0,90,L,10)}},
 cell:{rf:.6,f:(q,L,lo,R)=>{R('#d9d2ba',0,0,L,100);for(let j=0;j<2;j++)for(let i=Math.floor(lo/30)-1;i*30<lo+L;i++){const x=i*30-lo,y=5+j*29;R('#efe9d3',x+1.5,y+1.5,27,26);R('#fbf7e6',x+1.5,y+1.5,27,3);R('#c6bd9f',x+1.5,y+24,27,3.4);R('#b3a988',x+13.6,y+12.6,3,3)}R('#ffffff',0,0,L,3);dzrTilesLow(q,L,lo,R)}}
};
function dzrTilesLow(q,L,lo,R){R('#9fb0ae',0,64,L,36);for(let j=0;j<4;j++)for(let i=Math.floor(lo/12)-1;i*12<lo+L;i++){R(['#cfdad8','#dbe4e2','#c5d2d0'][Math.floor(dzrR(i,j,91)*3)],i*12-lo+.7,64.7+j*8,10.6,6.8)}R('#76877f',0,96,L,4)}
// how the four sides catch the light: hardly any difference where it is even, more further down
const dzrLit=(nx,ny,soft)=>nx<-.5?(soft?1:1.02):ny>.5?1:ny<-.5?.9:(soft?.93:.84);
const DZRSOFT=new Set(['lab','decon','ward','cell','tile','main','quar','cold','worn','staff']);
const dzrRt=(q,ox=0)=>(c,x,y,w,h)=>{q.fillStyle=c;q.fillRect(x+ox,y,w,h)};
// words painted on a wall that faces the camera: [x, the wall's foot y, words, how big (2: big), colour]
const DZRWT=[];
function dzrFaceTx(look,L,lo,k,wt){const W_=DZRWL[look]||DZRWL.lab,key=[look,L,look=='tank'||look=='react'||wt?lo:dzrMod(lo,5040),k,wt?wt.map(t=>t.join('')).join('/'):''].join('|');return dzrTx('w|'+key,L,100,q=>{q.save();const R=dzrRt(q);W_.f(q,L,lo,R);if(wt)for(const t of wt){const z=t[3]||2,s=String(t[2]);q.save();q.scale(z*1.15,z*1.9);spPix(q,s,(t[0]-lo)/(z*1.15),(t[4]!=null&&t[5]!=null?t[5]:10)/(z*1.9),t[4]||'#2f6f9c',1,'c');q.restore()}
 q.globalCompositeOperation='source-atop';if(k<1)R('rgba(20,26,40,'+((1-k)*.95).toFixed(3)+')',0,0,L,100);q.restore()})}
const dzrEndTx=(look,L,k)=>dzrTx('e|'+[look,L,k],L,100,q=>{const R=dzrRt(q),st=/temple|broken/.test(look),dk=/react|tank|tunnel|dark|cinema/.test(look);if(st){dzrStone(q,L,0,R,{moss:.3,band:0})}else{const c=dk?'#565e62':'#c3ced3';R(c,0,0,L,100);R(pcSh(c,1.22),0,0,1.6,100);R(pcSh(c,.68),L-1.6,0,1.6,100);R(pcSh(c,.8),0,0,L,3);for(let i=1;i<4;i++)R(pcSh(c,.72),0,i*25,L,1);R(pcSh(c,.6),0,94,L,6)}if(k<1)R('rgba(20,26,40,'+((1-k)*.95).toFixed(3)+')',0,0,L,100)});
// the pictures of one side: cut where the room before it changes
function dzrSegs(w,s){if(s._dz)return s._dz;const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),lo=Math.min(hz?s.ax:s.ay,hz?s.bx:s.by),hi=Math.max(hz?s.ax:s.ay,hz?s.bx:s.by),L=hi-lo,O=[],at=u=>dzrAt((hz?u:s.ax)+s.nx*7,(hz?s.ay:u)+s.ny*7,1);
 if(L<=DZRT+1){const f=at((lo+hi)/2)||dzrAt((s.ax+s.bx)/2,(s.ay+s.by)/2,DZRT+2),look=f?f.w:'lab';return s._dz=[{u0:0,u1:1,tx:dzrEndTx(look,Math.max(1,Math.round(L)),dzrLit(s.nx,s.ny,1)),rf:0}]}
 const E=[lo,hi];for(const f of DZRF)for(const e of hz?[f.r[0]-DZRT/2,f.r[2]+DZRT/2]:[f.r[1]-DZRT/2,f.r[3]+DZRT/2])if(e>lo+6&&e<hi-6&&(hz?s.ay>f.r[1]-20&&s.ay<f.r[3]+20:s.ax>f.r[0]-20&&s.ax<f.r[2]+20)&&!E.includes(e))E.push(e);E.sort((a,b)=>a-b);
 for(let i=0;i+1<E.length;i++){const f=at((E[i]+E[i+1])/2),p=O[O.length-1];if(p&&p.f===f){p.b=E[i+1];continue}O.push({a:E[i],b:E[i+1],f})}
 return s._dz=O.map(e=>{const look=e.f?e.f.w:null,l=Math.max(1,Math.round(e.b-e.a));if(!look)return null;const k=dzrLit(s.nx,s.ny,DZRSOFT.has(look)),wt=hz&&s.ny>0?DZRWT.filter(t=>Math.abs(t[1]-s.ay)<6&&t[0]>e.a-60&&t[0]<e.b+60):[];return{u0:(e.a-lo)/L,u1:(e.b-lo)/L,tx:dzrFaceTx(look,l,Math.round(e.a),k,wt.length?wt:null),rf:(DZRWL[look]||{}).rf||0,look}}).filter(Boolean)}
// a polished floor shows the wall that stands on it, upside down: the same picture below the floor (height -h), in three bands, each fainter
function dzrMirror(g,tx,s,u0,u1,a){const hz=Math.abs(s.bx-s.ax)>=Math.abs(s.by-s.ay),cx=cam.x+W/2,cy=cam.y+H/2+PVK,X0=s.ax+(s.bx-s.ax)*u0,X1=s.ax+(s.bx-s.ax)*u1,Y0=s.ay+(s.by-s.ay)*u0,Y1=s.ay+(s.by-s.ay)*u1,k=h=>1/(1+h/PVZ),ga=g.globalAlpha;
 for(const[h0,h1,b]of[[0,16,.26],[16,36,.17],[36,62,.09]]){g.globalAlpha=ga*a*b;const k0=k(h0),k1=k(h1),km=(k0+k1)/2;if(hz){const y0=cy+(s.ay-cy)*k0,y1=cy+(s.ay-cy)*k1;if(Math.abs(y1-y0)<.6)continue;const x0=cx+(X0-cx)*km,x1=cx+(X1-cx)*km;g.save();g.translate(x0,y0);g.scale((x1-x0)/tx.width,-(y1-y0)/(h1-h0));g.drawImage(tx,0,100-h1,tx.width,h1-h0,0,-(h1-h0),tx.width,h1-h0);g.restore()}
  else{const x0=cx+(s.ax-cx)*k0,x1=cx+(s.ax-cx)*k1;if(Math.abs(x1-x0)<.6)continue;const y0=cy+(Y0-cy)*km,y1=cy+(Y1-cy)*km;g.save();g.transform(0,(y1-y0)/tx.width,-(x1-x0)/(h1-h0),0,x0,y0);g.drawImage(tx,0,100-h1,tx.width,h1-h0,0,-(h1-h0),tx.width,h1-h0);g.restore()}}
 g.globalAlpha=ga}
function dzrWall(g,s,t0,t1,L,pr,Q,w){const S_=dzrSegs(w,s);if(t0<=0)for(const e of S_)if(e.rf)dzrMirror(g,e.tx,s,e.u0,e.u1,e.rf);const o=.7/Math.max(1,Math.hypot(s.bx-s.ax,s.by-s.ay));for(const e of S_)mnTexFace(g,e.tx,s,e.u0-o,e.u1+o,t0,t1,pr)}
dzrWall.over=()=>{};
PVWMAT[DZRID]=(w,s)=>w.s=='dzrrock'?dzrNone:PVLOW[w.s]?null:dzrWall;
function dzrNone(){}dzrNone.over=()=>{};
PVWPM[DZRID]={cap:{dzrwall:'#e6edef',dzrrock:'#08090c',hole:'#c3ced3'}};
// the tops of the walls: white steel where it is clean, dark steel and stone further down
const DZRCAP={react:'#7b736a',tank:'#6f8781',tunnel:'#8d877d',temple:'#7c8772',broken:'#a19f92',mixed:'#8f9a86',cinema:'#6d4a32',dark:'#59616f',office:'#8f6440',cracked:'#b3b2a6',cold:'#d3e6f0',worn:'#d3d9d8',archive:'#a9a88f'};
{const f0=pvFace_;pvFace_=function(g,f,pr,poly){if(!f.cap||!dzrIs()||f.w.s=='sglass')return f0(g,f,pr,poly);const w=f.w;g.globalAlpha=w.al||1;const a=pr(w.x0,w.y0,w.H),b=pr(w.x1,w.y1,w.H);if(w.s=='dzrrock'){g.fillStyle='#08090c';g.fillRect(a[0]-.6,a[1]-.6,b[0]-a[0]+1.2,b[1]-a[1]+1.2);return}
 let c=w._cc;if(!c){let e=null;const hz=w.x1-w.x0>=w.y1-w.y0,n=hz?[[(w.x0+w.x1)/2,w.y1+7],[(w.x0+w.x1)/2,w.y0-7]]:[[w.x0-7,(w.y0+w.y1)/2],[w.x1+7,(w.y0+w.y1)/2]];for(const[x,y]of n){const q=dzrAt(x,y);if(q&&(!e||DZRCAP[e.w]&&!DZRCAP[q.w]))e=q}c=w._cc=e&&DZRCAP[e.w]||'#e6edef'}
 let j=w._cj;if(!j){const O=HS.PV.W,m=(x,y)=>O.some(o=>o!==w&&o.s!='dzrrock'&&!o.walk&&x>o.x0-.1&&x<o.x1+.1&&y>o.y0-.1&&y<o.y1+.1),mx=(w.x0+w.x1)/2,my=(w.y0+w.y1)/2;j=w._cj=[m(w.x0-2,my),m(mx,w.y0-2),m(w.x1+2,my),m(mx,w.y1+2)].map(v=>v?-.7:.9)}
 g.fillStyle='#1b2228';g.fillRect(a[0]-.6,a[1]-.6,b[0]-a[0]+1.2,b[1]-a[1]+1.2);g.fillStyle=c;g.fillRect(a[0]+j[0],a[1]+j[1],b[0]-a[0]-j[0]-j[2],b[1]-a[1]-j[1]-j[3])}}
// ---------- which walls go see-through ----------
// Not all of them within a few tiles: only what covers, on the screen, whoever this picture is for, and a little round him
const DZRNEAR=[26,96,.24];
function dzrNearAl(w,me){if(PVLOW[w.s])return 1;const cx=cam.x+W/2,cy=cam.y+H/2+PVK,s=1/(1-w.H/PVZ),hz=w.x1-w.x0>=w.y1-w.y0||w.s=='dzrrock';
 const X0=Math.min(w.x0,cx+(w.x0-cx)*s),X1=Math.max(w.x1,cx+(w.x1-cx)*s),Y0=Math.min(w.y0,cy+(w.y0-cy)*s),Y1=w.y1;
 const bh=me.y<=w.y0+3||(cx<w.x0&&me.x>=w.x1-3||cx>w.x1&&me.x<=w.x0+3)&&me.y<w.y1+6;if(!bh)return 1;
 const dx=Math.max(0,X0-me.x-14,me.x-14-X1),dy=Math.max(0,Y0-me.y-6,me.y-56-Y1),d=Math.hypot(dx,dy*(hz?1:.8));return DZRNEAR[2]+(1-DZRNEAR[2])*cl((d-DZRNEAR[0])/(DZRNEAR[1]-DZRNEAR[0]),0,1)}
PVWNEAR.add(DZRID);PVSMOOTH.add(DZRID);{const n0=pvNearAl;pvNearAl=function(w,me,hr){return dzrIs()?dzrNearAl(w,me):n0(w,me,hr)}}
// ================= floors =================
// Painted once into the map. B: {x, y, w, h}; R(colour, x, y, w, h) in map px. Whatever repeats counts from the map's corner, so it runs on through a doorway
const dzrBlot=(g,x,y,r,c,a)=>{const G=g.createRadialGradient(x,y,0,x,y,r);if(!G)return;G.addColorStop(0,'rgba('+c+','+a+')');G.addColorStop(.6,'rgba('+c+','+(a*.5).toFixed(3)+')');G.addColorStop(1,'rgba('+c+',0)');g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)};
// a joint every n px; a: its colour, b: the light beside it
const dzrGrid=(B,R,n,a,b,ox=0,oy=0,m=n)=>{for(let x=Math.ceil((B.x-ox)/n)*n+ox;x<B.x+B.w;x+=n){R(a,x,B.y,1,B.h);if(b)R(b,x+1,B.y,1,B.h)}for(let y=Math.ceil((B.y-oy)/m)*m+oy;y<B.y+B.h;y+=m){R(a,B.x,y,B.w,1);if(b)R(b,B.x,y+1,B.w,1)}};
// the light panels of the ceiling, seen in a polished floor: soft white bars, every so many px
function dzrGleam(g,B,R,a=.5,c='255,255,255'){const lg=B.w>=B.h,n=lg?Math.max(1,Math.round(B.w/210)):Math.max(1,Math.round(B.h/210)),m=lg?Math.max(1,Math.round(B.h/230)):Math.max(1,Math.round(B.w/230));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const cx=lg?B.x+B.w*(i+.5)/n:B.x+B.w*(j+.5)/m,cy=lg?B.y+B.h*(j+.5)/m:B.y+B.h*(i+.5)/n,w=lg?116:18,h=lg?18:116;for(const[p,q]of[[16,.10],[10,.16],[5,.26],[0,.42]])R('rgba('+c+','+(a*q).toFixed(3)+')',cx-w/2-p,cy-h/2-p,w+p*2,h+p*2)}}
// where floor and wall meet: a coved edge and a little shade
const dzrCove=(B,R,c='70,96,110',a=.16)=>{for(let k=0;k<5;k++){const v='rgba('+c+','+(a*(1-k/5)*.5).toFixed(3)+')',n=3+k*4;R(v,B.x,B.y,B.w,n);R(v,B.x,B.y+B.h-n,B.w,n);R(v,B.x,B.y,n,B.h);R(v,B.x+B.w-n,B.y,n,B.h)}};
// dirt where people walk (down the middle), drips, cracks: w how worn
function dzrWear(g,B,R,w,c='58,50,38'){const n=B.w*B.h*w;for(let i=0;i<n/5200;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,101)*B.w,B.y+dzrR(i,2+B.y,101)*B.h,18+dzrR(i,3,101)*70,c,.05+dzrR(i,4,101)*.10);for(let i=0;i<n/900;i++)R(i%3?'rgba(34,32,30,.13)':'rgba(255,255,255,.16)',B.x+dzrR(i+B.x,5,101)*B.w,B.y+dzrR(i,6+B.y,101)*B.h,3+dzrR(i,7,101)*16,1+dzrR(i,8,101)*1.4);
 g.strokeStyle='rgba(38,40,42,.42)';for(let i=0;i<n/26000;i++){let x=B.x+dzrR(i+B.x,9,101)*B.w,y=B.y+dzrR(i,10+B.y,101)*B.h,e=dzrR(i,11,101)*6.28;g.lineWidth=1+dzrR(i,12,101)*.8;g.beginPath();g.moveTo(x,y);const m=5+dzrR(i,13,101)*9;for(let k=0;k<m;k++){e+=(dzrR(i,k,102)-.5)*1.2;x+=Math.cos(e)*13;y+=Math.sin(e)*13;g.lineTo(x,y);if(dzrR(k,i,103)<.22){g.lineTo(x+Math.cos(e+1)*14,y+Math.sin(e+1)*14);g.moveTo(x,y)}}g.stroke()}}
// roots over a floor
function dzrFRoots(g,B,n){for(let i=0;i<n;i++){const s=Math.floor(dzrR(i+B.x,1,111)*4);let x=s==0?B.x:s==1?B.x+B.w:B.x+dzrR(i,2+B.y,111)*B.w,y=s==2?B.y:s==3?B.y+B.h:B.y+dzrR(i,3+B.x,111)*B.h,e=[0,Math.PI,Math.PI/2,-Math.PI/2][s]+(dzrR(i,4,111)-.5);const m=9+dzrR(i,5,111)*13,w0=3+dzrR(i,6,111)*4;let P=[[x,y]];for(let k=0;k<m;k++){e+=(dzrR(i,k,112)-.5)*.9;x+=Math.cos(e)*12;y+=Math.sin(e)*12;P.push([x,y])}for(const[o,c,d]of[[1.6,'rgba(10,8,6,.5)',2],[0,'#4b3b2a',0],[-.9,'#6d573c',-.6]]){g.strokeStyle=c;g.lineCap='round';for(let k=1;k<P.length;k++){const w=w0*(1-k/P.length)+1;g.lineWidth=Math.max(.8,o==-.9?w*.35:w+(o>0?1.4:0));g.beginPath();g.moveTo(P[k-1][0]+d,P[k-1][1]+d);g.lineTo(P[k][0]+d,P[k][1]+d);g.stroke()}}g.lineCap='butt'}}
// old blocks on the ground
function dzrFStone(g,B,R,o={}){const C=o.c||['#59655a','#647063','#515c51','#6d786a','#5d685c'],S=o.s||64;R(o.j||'#222722',B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/S);j*S<B.y+B.h;j++){const off=dzrMod(j,2)*S*.5+(dzrR(j,3,121)-.5)*12;let x=Math.floor((B.x-off)/ (S*4))*S*4+off,i=Math.floor((B.x-off)/(S*4))*9;while(x<B.x+B.w){const w=S*(.8+dzrR(i,j,121)*.75),u=dzrR(i,j,122);if(x+w>B.x){const y=j*S;R(C[Math.floor(u*C.length)],x+1.5,y+1.5,w-3,S-3);R('rgba(232,238,214,.13)',x+1.5,y+1.5,w-3,2);R('rgba(232,238,214,.08)',x+1.5,y+1.5,2,S-3);R('rgba(6,10,8,.30)',x+1.5,y+S-4.5,w-3,3);for(let k=0;k<7;k++)R(k%2?'rgba(8,12,10,.15)':'rgba(236,242,220,.07)',x+4+dzrR(i,k,123)*(w-14),y+4+dzrR(k,j+i,124)*(S-12),4+dzrR(k,i,125)*12,1.6+dzrR(i,k,126)*2);if(u>.88){g.strokeStyle='rgba(6,9,7,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(x+w*.2,y+2);g.lineTo(x+w*.45,y+S*.45);g.lineTo(x+w*.38,y+S-3);g.stroke()}}x+=w;i++}}
 const M=o.moss==null?.5:o.moss;for(let i=0;i<B.w*B.h*M/1500;i++){const u=dzrR(i,1+B.x,127);R(u<.5?'rgba(70,104,54,.34)':'rgba(94,128,66,.28)',B.x+dzrR(i+B.y,2,127)*B.w,Math.round((B.y+dzrR(i,3+B.x,127)*B.h)/S)*S+(dzrR(i,4,127)-.5)*12,5+dzrR(i,5,127)*18,2+dzrR(i,6,127)*4)}}
const dzrFTile=(B,R,n,C,g,b)=>{R(g,B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/n);j*n<B.y+B.h;j++)for(let i=Math.floor(B.x/n);i*n<B.x+B.w;i++){R(C[Math.floor(dzrR(i,j,131)*C.length)],i*n+.8,j*n+.8,n-1.6,n-1.6);if(b)R(b,i*n+.8,j*n+.8,n-1.6,1)}};
const dzrWhite=(g,B,R,o={})=>{R(o.b||'#dbe3e6',B.x,B.y,B.w,B.h);for(let i=0;i<B.w*B.h/15000;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,141)*B.w,B.y+dzrR(i,2+B.y,141)*B.h,60+dzrR(i,3,141)*90,i%2?'255,255,255':'120,150,164',.05+dzrR(i,4,141)*.05);for(let i=0;i<B.w*B.h/2600;i++)R(i%2?'rgba(255,255,255,.35)':'rgba(70,96,110,.10)',B.x+dzrR(i+B.y,5,141)*B.w,B.y+dzrR(i,6+B.x,141)*B.h,1+dzrR(i,7,141)*2,1);dzrGrid(B,R,o.n||128,'rgba(92,120,134,.34)','rgba(255,255,255,.55)',o.ox||0,o.oy||0)};
const dzrHaz=(g,x,y,w,h,n=16,a='#dcae22',b='#26272b')=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=a;g.fillRect(x,y,w,h);g.fillStyle=b;const m=Math.max(w,h);for(let k=-m;k<w+h+n;k+=n*2){g.beginPath();g.moveTo(x+k,y);g.lineTo(x+k+n,y);g.lineTo(x+k+n-h,y+h);g.lineTo(x+k-h,y+h);g.fill()}g.restore()};
// steel tread plate
const dzrPlate=(g,B,R,c,o={})=>{const P=o.p||128;R(c,B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/12);j*12<B.y+B.h;j++)for(let i=Math.floor(B.x/12);i*12<B.x+B.w;i++){const x=i*12+3,y=j*12+4;if((i+j)&1){R('rgba(255,255,255,.13)',x,y,6,1.6);R('rgba(0,0,0,.24)',x,y+1.6,6,1)}else{R('rgba(255,255,255,.13)',x+2,y-2,1.6,6);R('rgba(0,0,0,.24)',x+3.6,y-2,1,6)}}for(let j=Math.floor(B.y/P);j*P<B.y+B.h;j++)for(let i=Math.floor(B.x/P);i*P<B.x+B.w;i++){const u=dzrR(i,j,151);R(u<.5?'rgba(255,255,255,.04)':'rgba(0,0,0,.09)',i*P,j*P,P,P);for(const a of[6,P-9])for(const b of[6,P-9]){R('rgba(0,0,0,.45)',i*P+a,j*P+b,4,4);R('rgba(255,255,255,.30)',i*P+a,j*P+b,3,1.4)}}dzrGrid(B,R,P,'rgba(0,0,0,.55)','rgba(255,255,255,.16)')};
const DZRFL={
 white(g,B,R){dzrWhite(g,B,R);dzrGleam(g,B,R,.62);dzrCove(B,R)},
 worn(g,B,R){dzrWhite(g,B,R,{b:'#cbd1cf'});dzrGleam(g,B,R,.26);dzrWear(g,B,R,1);dzrCove(B,R,'50,58,60',.3)},
 grate(g,B,R){dzrFTile(B,R,24,['#d9e6e8','#e3eef0','#d0dfe2'],'#93aab0','rgba(255,255,255,.6)');// the drain down the middle, under a steel grating
  const y=B.y+B.h/2-34;R('#20282b',B.x+26,y,B.w-52,68);for(let x=B.x+28;x<B.x+B.w-28;x+=8){R('#8a9aa0',x,y+1,3,66);R('#c9d6da',x,y+1,1,66)}for(const k of[2,22,44,64])R('#6d7c82',B.x+26,y+k-1,B.w-52,3);R('#aebdc2',B.x+24,y-3,B.w-48,3);R('#4b575c',B.x+24,y+68,B.w-48,3);dzrCove(B,R)},
 ward(g,B,R){dzrWhite(g,B,R,{b:'#cfddd4',n:192});R('#9cc4ae',B.x+10,B.y+10,B.w-20,5);R('#9cc4ae',B.x+10,B.y+B.h-15,B.w-20,5);R('#9cc4ae',B.x+10,B.y+10,5,B.h-20);R('#9cc4ae',B.x+B.w-15,B.y+10,5,B.h-20);dzrGleam(g,B,R,.42);dzrWear(g,B,R,.35);dzrCove(B,R)},
 wood(g,B,R){R('#5a3c24',B.x,B.y,B.w,B.h);const C=['#8a6238','#94693d','#7f5932','#9c7144','#866038'];for(let j=Math.floor(B.y/14);j*14<B.y+B.h;j++){let x=Math.floor(B.x/300)*300-dzrR(j,1,161)*80,i=0;while(x<B.x+B.w){const w=54+dzrR(i,j,161)*70;if(x+w>B.x){R(C[Math.floor(dzrR(i,j,162)*5)],x+.7,j*14+.7,w-1.4,12.6);R('rgba(255,230,190,.18)',x+.7,j*14+.7,w-1.4,1);R('rgba(40,20,8,.16)',x+6,j*14+5,w*.5,1);R('rgba(40,20,8,.12)',x+w*.4,j*14+9,w*.45,1)}x+=w;i++}}dzrCove(B,R,'30,16,8',.5)},
 mail(g,B,R){dzrWhite(g,B,R,{b:'#a9b3c1',n:160});dzrGleam(g,B,R,.24);dzrWear(g,B,R,.7,'40,44,54');dzrCove(B,R,'30,38,54',.34)},
 lino(g,B,R){R('#71836f',B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/32);j*32<B.y+B.h;j++)for(let i=Math.floor(B.x/32);i*32<B.x+B.w;i++){R((i+j)&1?'#7b8d78':'#687a67',i*32+.6,j*32+.6,30.8,30.8);for(let k=0;k<6;k++)R(k%2?'rgba(230,238,214,.13)':'rgba(20,30,20,.13)',i*32+dzrR(i,k+j,171)*28,j*32+dzrR(j,k+i,172)*28,3+dzrR(k,i,173)*7,1.4)}dzrWear(g,B,R,.6);dzrCove(B,R,'16,26,18',.44)},
 carpet(g,B,R){R('#274a53',B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/4);j*4<B.y+B.h;j++)R(j&1?'rgba(255,255,255,.022)':'rgba(0,0,0,.05)',B.x,j*4,B.w,2);for(let j=Math.floor(B.y/48);j*48<B.y+B.h;j++)for(let i=Math.floor(B.x/48);i*48<B.x+B.w;i++){const x=i*48+(j&1)*24+12,y=j*48+14,c='rgba(196,156,78,.50)';for(const d of[0,6,12,18])R(c,x+d,y+6-(d==6||d==12?4:0),1.6,14+(d==6||d==12?4:0));R(c,x-1,y+20,22,1.6);R(c,x-1,y+9,22,1.2)}dzrCove(B,R,'4,12,16',.6)},
 staff(g,B,R){dzrFTile(B,R,32,['#cdb98c','#d6c497'],'#a08c60','rgba(255,250,226,.35)');for(let j=Math.floor(B.y/32);j*32<B.y+B.h;j++)for(let i=Math.floor(B.x/32);i*32<B.x+B.w;i++)if((i+j)&1)R('#a9683e',i*32+.8,j*32+.8,30.4,30.4),R('rgba(255,226,190,.24)',i*32+.8,j*32+.8,30.4,1);dzrGleam(g,B,R,.16,'255,240,206');dzrWear(g,B,R,.5);dzrCove(B,R,'60,34,12',.4)},
 tile(g,B,R){dzrFTile(B,R,16,['#d3dbdb','#dde4e3','#c9d2d2'],'#8f9c9e','rgba(255,255,255,.5)');dzrWear(g,B,R,.4);dzrCove(B,R)},
 cell(g,B,R){dzrFTile(B,R,20,['#c9c7b8','#d2d0c2','#c0beae'],'#918e7e','rgba(255,255,246,.4)');const x=B.x+B.w/2,y=B.y+B.h*.62;g.fillStyle='#3a3c3a';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.fillStyle='#8f938e';for(let k=-2;k<3;k++)g.fillRect(x-5,y+k*2.4-.6,10,1.1);dzrWear(g,B,R,.8,'92,78,44');dzrCove(B,R,'70,64,40',.34)},
 cold(g,B,R){dzrPlate(g,B,R,'#a7b9c3');for(let i=0;i<B.w*B.h/5200;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,181)*B.w,B.y+dzrR(i,2+B.y,181)*B.h,24+dzrR(i,3,181)*80,'236,248,255',.10+dzrR(i,4,181)*.26);for(let k=0;k<6;k++){const v='rgba(240,250,255,'+(.16*(1-k/6)).toFixed(3)+')',n=8+k*9;R(v,B.x,B.y,B.w,n);R(v,B.x,B.y+B.h-n,B.w,n);R(v,B.x,B.y,n,B.h);R(v,B.x+B.w-n,B.y,n,B.h)}},
 ice(g,B,R){R('#a4cbdd',B.x,B.y,B.w,B.h);for(let i=0;i<B.w*B.h/2600;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,182)*B.w,B.y+dzrR(i,2+B.y,182)*B.h,20+dzrR(i,3,182)*70,i%3?'226,246,255':'60,118,158',.10+dzrR(i,4,182)*.24);g.strokeStyle='rgba(244,253,255,.55)';for(let i=0;i<B.w*B.h/5200;i++){let x=B.x+dzrR(i+B.y,5,182)*B.w,y=B.y+dzrR(i,6+B.x,182)*B.h,e=dzrR(i,7,182)*6.28;g.lineWidth=.8+dzrR(i,8,182);g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){e+=(dzrR(i,k,183)-.5)*1.5;x+=Math.cos(e)*22;y+=Math.sin(e)*22;g.lineTo(x,y)}g.stroke()}},
 quar(g,B,R){dzrWhite(g,B,R,{b:'#d8d8c8',n:96});dzrWear(g,B,R,.8);dzrCove(B,R,'80,74,40',.3)},
 dark(g,B,R){R('#3a404b',B.x,B.y,B.w,B.h);for(let j=Math.floor(B.y/48);j*48<B.y+B.h;j++)for(let i=Math.floor(B.x/48);i*48<B.x+B.w;i++){R((i+j)&1?'#414855':'#373d48',i*48+.6,j*48+.6,46.8,46.8);for(let k=0;k<6;k++)(i+j)&1?R('rgba(255,255,255,.03)',i*48+2,j*48+4+k*8,44,3):R('rgba(255,255,255,.03)',i*48+4+k*8,j*48+2,3,44)}dzrCove(B,R,'4,6,12',.6)},
 tank(g,B,R){dzrPlate(g,B,R,'#46534f',{p:160});for(let i=0;i<B.w*B.h/9000;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,184)*B.w,B.y+dzrR(i,2+B.y,184)*B.h,30+dzrR(i,3,184)*90,i%2?'120,220,170':'8,20,16',.06+dzrR(i,4,184)*.10);dzrCove(B,R,'4,14,10',.6)},
 cracked(g,B,R){dzrWhite(g,B,R,{b:'#a9aba0',n:64});dzrWear(g,B,R,3.2);dzrFRoots(g,B,Math.round(B.w*B.h/9000));dzrCove(B,R,'20,20,14',.5)},
 react(g,B,R){dzrPlate(g,B,R,'#5d5751',{p:128});for(let i=0;i<B.w*B.h/9000;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,185)*B.w,B.y+dzrR(i,2+B.y,185)*B.h,30+dzrR(i,3,185)*80,i%2?'150,70,26':'10,8,8',.08+dzrR(i,4,185)*.12);dzrCove(B,R,'10,6,4',.6)},
 steel(g,B,R){R('#676a6e',B.x,B.y,B.w,B.h);for(let i=0;i<B.w*B.h/1400;i++)R(i%2?'rgba(255,255,255,.06)':'rgba(10,12,16,.10)',B.x+dzrR(i+B.x,1,186)*B.w,B.y+dzrR(i,2+B.y,186)*B.h,10+dzrR(i,3,186)*40,1.6);dzrGrid(B,R,128,'rgba(10,10,14,.5)','rgba(255,255,255,.12)');for(let i=0;i<B.w*B.h/11000;i++)dzrBlot(g,B.x+dzrR(i+B.x,4,186)*B.w,B.y+dzrR(i,5+B.y,186)*B.h,12+dzrR(i,6,186)*34,'12,10,12',.30);dzrCove(B,R,'6,6,10',.5)},
 // the laboratory's floor ends: tiles first, then fewer, then the rock they were laid on
 broken(g,B,R){dzrFStone(g,B,R,{c:['#57534b','#625d54','#4c4841','#6b655b'],j:'#1f1c18',moss:.35});for(let j=Math.floor(B.y/32);j*32<B.y+B.h;j++)for(let i=Math.floor(B.x/32);i*32<B.x+B.w;i++){const d=(j*32-B.y)/B.h,u=dzrR(i,j,187);if(u<d*1.25-.12)continue;const k=(dzrR(i,j,188)-.5)*(d*.5),x=i*32+16,y=j*32+16;g.save();g.translate(x,y);g.rotate(k);g.fillStyle='rgba(10,8,6,.5)';g.fillRect(-15,-13.4,31,31);g.fillStyle=u<.5?'#a9aaa0':'#b8b9ae';g.fillRect(-15.2,-15.2,30.4,30.4);g.fillStyle='rgba(255,255,250,.30)';g.fillRect(-15.2,-15.2,30.4,1.4);if(dzrR(j,i,189)<.3){g.strokeStyle='rgba(30,28,24,.6)';g.lineWidth=1;g.beginPath();g.moveTo(-15,-6);g.lineTo(0,2);g.lineTo(6,15);g.stroke()}g.restore()}dzrWear(g,B,R,1.6);dzrFRoots(g,B,Math.round(B.w*B.h/6000));dzrCove(B,R,'10,8,6',.6)},
 temple(g,B,R){dzrFStone(g,B,R,{moss:.9});dzrFRoots(g,B,Math.round(B.w*B.h/26000));dzrCove(B,R,'4,8,6',.7)},
 mixed(g,B,R){dzrFStone(g,B,R,{moss:.5});for(let j=Math.floor(B.y/64);j*64<B.y+B.h;j++)for(let i=Math.floor(B.x/64);i*64<B.x+B.w;i++){const d=(i*64-B.x)/B.w;if(dzrR(i,j,191)>d*1.15)continue;R('#4a5557',i*64+1,j*64+2,63,63);R(dzrR(i,j,192)<.5?'#c6cecd':'#d2dad9',i*64+1,j*64+1,62,62);R('rgba(255,255,255,.5)',i*64+1,j*64+1,62,1.4)}dzrWear(g,B,R,.9);dzrCove(B,R,'8,12,12',.5)},
 // the main laboratory: white again, whiter than before, with the old temple's stones showing in a ring that was there first
 main(g,B,R){dzrWhite(g,B,R,{b:'#d3dee2',n:128});const x=B.x+B.w/2,y=B.y+B.h/2;g.save();g.beginPath();g.ellipse(x,y,472,352,0,0,7);g.ellipse(x,y,392,280,0,0,7);g.clip('evenodd');dzrFStone(g,{x:x-480,y:y-360,w:960,h:720},R,{moss:.3,s:48});g.restore();for(const[a,b,w,c]of[[472,352,7,'#8fa2a9'],[392,280,7,'#8fa2a9'],[472,352,2.4,'#e8f4f6'],[392,280,2.4,'#e8f4f6'],[300,206,2,'rgba(37,183,196,.55)'],[150,104,2,'rgba(37,183,196,.55)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.stroke()}dzrGleam(g,B,R,.4);for(let j=0;j<7;j++)for(let i=0;i<13;i++){const a=2690+i*88,b=3180+j*110;g.fillStyle='rgba(40,60,70,.35)';g.beginPath();g.arc(a+.8,b+1.4,10.4,0,7);g.fill();g.fillStyle='#aebcc3';g.beginPath();g.arc(a,b,10,0,7);g.fill();g.fillStyle='#e8f0f2';g.beginPath();g.arc(a,b-.8,9,0,7);g.fill();g.fillStyle='#2b363c';g.beginPath();g.arc(a,b,7.2,0,7);g.fill();g.fillStyle='#8d9ba3';for(let k=-2;k<3;k++)g.fillRect(a-6.4*Math.sqrt(1-k*k/7.2),b+k*2.7-.6,12.8*Math.sqrt(1-k*k/7.2),1.2);g.fillStyle='#c9d5da';g.beginPath();g.arc(a,b,2,0,7);g.fill()}dzrCove(B,R)},
 concrete(g,B,R){R('#6f6c66',B.x,B.y,B.w,B.h);for(let i=0;i<B.w*B.h/2600;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,193)*B.w,B.y+dzrR(i,2+B.y,193)*B.h,16+dzrR(i,3,193)*60,i%2?'255,246,230':'14,12,12',.03+dzrR(i,4,193)*.06);dzrGrid(B,R,160,'rgba(20,16,16,.5)','rgba(255,250,240,.10)');dzrWear(g,B,R,1.4,'30,24,20');dzrCove(B,R,'10,8,8',.5)},
 // steel plates laid over nothing: each will be a piece that falls
 plates(g,B,R){R('#1c0f0a',B.x,B.y,B.w,B.h);dzrPlate(g,{x:B.x,y:B.y,w:B.w,h:B.h},R,'#6b6259',{p:92});for(let i=0;i<B.w*B.h/7000;i++)dzrBlot(g,B.x+dzrR(i+B.x,1,194)*B.w,B.y+dzrR(i,2+B.y,194)*B.h,20+dzrR(i,3,194)*60,i%2?'140,64,24':'10,8,8',.10+dzrR(i,4,194)*.14);dzrHaz(g,B.x,B.y,10,B.h);dzrHaz(g,B.x+B.w-10,B.y,10,B.h)},
 road(g,B,R){R('#8b8983',B.x,B.y,B.w,B.h);dzrGrid(B,R,96,'rgba(30,28,26,.42)','rgba(255,255,250,.14)');const e=58;R('#3c3e43',B.x+e,B.y,B.w-e*2,B.h);for(let i=0;i<B.w*B.h/420;i++)R(['rgba(255,255,255,.06)','rgba(0,0,0,.16)','rgba(120,120,130,.12)'][i%3],B.x+e+dzrR(i+B.x,1,195)*(B.w-e*2),B.y+dzrR(i,2+B.y,195)*B.h,1+dzrR(i,3,195)*3,1+dzrR(i,4,195)*2);for(const x of[B.x+e+5,B.x+B.w-e-8])R('#d8d6cc',x,B.y,3,B.h);for(let y=B.y+20;y<B.y+B.h;y+=88)R('#e2b93a',B.x+B.w/2-2.5,y,5,46);dzrWear(g,B,R,.8,'20,18,18');dzrCove(B,R,'10,8,8',.4)},
 sill(g,B,R){const hz=B.w>B.h;R('#7f8b91',B.x,B.y,B.w,B.h);if(hz){R('#c3ced3',B.x,B.y+1,B.w,2);R('#4a555a',B.x,B.y+B.h-2,B.w,2);for(let x=B.x+4;x<B.x+B.w-3;x+=8)R('rgba(20,30,36,.35)',x,B.y+4,4,B.h-8)}else{R('#c3ced3',B.x+1,B.y,2,B.h);R('#4a555a',B.x+B.w-2,B.y,2,B.h);for(let y=B.y+4;y<B.y+B.h-3;y+=8)R('rgba(20,30,36,.35)',B.x+4,y,B.w-8,4)}}
};
const DZRFC={white:'#dbe3e6',worn:'#cbd1cf',grate:'#d9e6e8',ward:'#cfddd4',wood:'#8a6238',mail:'#a9b3c1',lino:'#71836f',carpet:'#274a53',staff:'#cdb98c',tile:'#d3dbdb',cell:'#c9c7b8',cold:'#8fa9b8',ice:'#8fc4de',quar:'#d8d8c8',dark:'#3a404b',tank:'#46534f',cracked:'#a9aba0',react:'#5d5751',steel:'#676a6e',broken:'#8f8e84',temple:'#59655a',mixed:'#8f9a94',main:'#d3dee2',concrete:'#6f6c66',plates:'#6b6259',road:'#3c3e43',sill:'#7f8b91'};
cmAddArea({id:'dzrfloor',n:'Laboratory floor (Day Zero)',cat:'ground',fl:null,def:{o:{s:'white'}},opts:[['s','Look',Object.keys(DZRFC).map(k=>[k,k])],['k','Room (whose light it has)',[['','None']].concat(DZRF.map(f=>[f.k,f.k]),Object.keys(DZRD).map(k=>[k,k]))]],min:[4,4],pri:-60,f(g,o){const s=ao(o,'s','white'),B={x:o.x,y:o.y,w:o.w,h:o.h};if(!dzrCan()||!g.createRadialGradient||!DZRFL[s]){g.fillStyle=DZRFC[s]||'#ccc';g.fillRect(B.x,B.y,B.w,B.h);return}g.save();try{g.beginPath();g.rect(B.x,B.y,B.w,B.h);g.clip();DZRFL[s](g,B,dzrRt(g))}catch(e){dzrSay('floor '+s,e)}g.restore()},
 // the room's own light: drawn every frame from its state (dzrRoomLt)
 lts(o,L){const k=ao(o,'k',''),f=DZRFI[k];if(!f)return;const r=f.r,pt=DZRPT.filter(p=>p.a==k||p.b==k);const put=(r,rf_,pt)=>L.push({x:(r[0]+r[2])/2,y:(r[1]+r[3])/2,r:Math.hypot(r[2]-r[0],r[3]-r[1])/2+140,c:'#ffffff',i:1,f:'dzroom',rf_,pt,vis:0,dr:dzrRoomLt}),q=DZRCUT[k];if(!q){put(r,f,pt);return}for(const e of[0,1]){const h=r.slice(),ax=q[0];h[e?ax:ax+2]=q[1];put(h,{...f,r:h},pt.filter(p=>{const m=(p.r[ax]+p.r[ax+2])/2;return e?m>=q[1]:m<q[1]}))}}});
// ================= glass =================
// Laboratory glass: panes as high as the walls between slim steel posts, a rail below and above; faintly green, greener at its edges, with the lights of the ceiling in it, and hands that leaned on it.
// The style is the industrial safety glass (sglass, world/perspective-glass.js); on this map it is drawn from here. w.brk: broken out; w.fr: frosted (0..1)
const DZRGLH=100,DZRGC={tint:[156,232,206],post:'#b9c6cb',rail:'#d9e2e5',dk:'#6d7b82',cap:'#e6eef0'};
function dzrPane(g,P,u0,u1,o){// one pane between two posts. P(u, h) → the screen; o: {sd its number, fr frosted, brk, lit}
 const poly=(L,c)=>{g.fillStyle=c;g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()},q=(a,b,h0,h1,c)=>poly([P(a,h0),P(b,h0),P(b,h1),P(a,h1)],c),W_=u1-u0,X=v=>u0+W_*v,T=DZRGC.tint,sd=o.sd|0;
 if(o.brk){// what is left in the frame: teeth along the foot and the sides
  g.fillStyle='rgba(190,240,224,.55)';for(let k=0;k<9;k++){const a=dzrR(k,sd,211),b=dzrR(k,sd,212),v=k/9;g.beginPath();g.moveTo(...P(X(v),6));g.lineTo(...P(X(v+.12),6));g.lineTo(...P(X(v+.03+a*.08),8+b*22));g.closePath();g.fill();if(k%3==0){g.beginPath();const e=k%2;g.moveTo(...P(X(e),94));g.lineTo(...P(X(e),94-20-b*18));g.lineTo(...P(X(e?.88-a*.06:.12+a*.06),94));g.closePath();g.fill()}}return}
 q(u0,u1,6,94,'rgba('+T.join()+','+(.105+(o.fr||0)*.34).toFixed(3)+')');q(u0,u1,6,20,'rgba('+T.join()+',.05)');q(u0,u1,80,94,'rgba(236,255,250,.07)');
 // the ceiling's lights in it: a broad slanting band and a thin one, where the pane's number puts them
 const a=.06+dzrR(sd,1,213)*.42,s=.20;for(const[p,w,al]of[[a,.17,.13],[a+.23,.045,.20],[a+.31,.02,.13]]){const c=v=>X(Math.max(0,Math.min(1,v)));if(p>1)continue;poly([P(c(p),8),P(c(p+w),8),P(c(p+w+s),93),P(c(p+s),93)],'rgba(255,255,255,'+al+')')}
 q(u0,u1,87.5,89,'rgba(255,255,255,.34)');
 // the row of small squares at eye height, so that nobody walks into it
 for(let k=0;k<Math.round(o.w/11);k++){const v=(k+.5)/Math.round(o.w/11),e=1.7/o.w;q(X(v-e),X(v+e),49,52.4,'rgba(255,255,255,.46)')}
 // green where one looks along the glass: its edges
 q(u0,u1,92.6,94.6,'rgba(74,190,150,.85)');q(u0,X(1.6/o.w),6,94,'rgba(74,190,150,.45)');q(X(1-1.6/o.w),u1,6,94,'rgba(74,190,150,.45)');
 if(dzrR(sd,2,213)<.32&&!o.fr){const x=.2+dzrR(sd,3,213)*.6,h=40+dzrR(sd,4,213)*22,k=1/o.w;g.fillStyle='rgba(255,255,255,.20)';for(const[dx,dh,w,l]of[[-4,4,1.6,7],[-1.4,7,1.6,8],[1.2,7,1.6,8],[3.8,5,1.6,7],[-3.6,-4,8,8]])q(X(x+dx*k),X(x+(dx+w)*k),h+dh,h+dh+l,'rgba(255,255,255,.17)');q(X(x-2*k),X(x-.6*k),h-26,h-4,'rgba(255,255,255,.08)')}
 if(o.crk>0){g.strokeStyle='rgba(246,255,252,'+(.4+.5*o.crk).toFixed(2)+')';g.lineWidth=.9;g.beginPath();const cu=o.cu==null?.5:o.cu,ch=o.ch==null?52:o.ch,n=6+Math.round(7*o.crk);for(let i=0;i<n;i++){const e=i/n*6.283+dzrR(i,sd,214),R_=(12+dzrR(i,sd,215)*38)*o.crk;g.moveTo(...P(X(cu),ch));for(let j=1;j<=4;j++){const r=R_*j/4;g.lineTo(...P(X(Math.max(0,Math.min(1,cu+(Math.cos(e+(dzrR(i,j,216)-.5)*.7)*r)/o.w))),Math.max(7,Math.min(93,ch+Math.sin(e+(dzrR(i,j,217)-.5)*.7)*r))))}}for(const r of[8,17,28]){if(r>40*o.crk)break;for(let i=0;i<=n;i++){const e=i/n*6.283,p=P(X(Math.max(0,Math.min(1,cu+Math.cos(e)*r/o.w))),Math.max(7,Math.min(93,ch+Math.sin(e)*r)));i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}}g.stroke();poly([P(X(cu-3/o.w),ch-3),P(X(cu+3/o.w),ch-3),P(X(cu+3/o.w),ch+3),P(X(cu-3/o.w),ch+3)],'rgba(255,255,255,.5)')}}
// a run of glass from A to B on the ground: posts every bay px, rails, panes
function dzrGlassRun(g,ax,ay,bx,by,pr,o={}){const len=Math.hypot(bx-ax,by-ay)||1,P=(u,h)=>pr(ax+(bx-ax)*u,ay+(by-ay)*u,h),q=(a,b,h0,h1,c)=>{const p=P(a,h0),r=P(b,h0),s=P(b,h1),t=P(a,h1);g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(r[0],r[1]);g.lineTo(s[0],s[1]);g.lineTo(t[0],t[1]);g.closePath();g.fill()},bay=o.bay||92,n=Math.max(1,Math.round(len/bay)),L=o.L==null?1:o.L,sd0=Math.round(ax*.37+ay*.71)+(o.sd||0),pw=1.7/len;
 for(let i=0;i<n;i++)dzrPane(g,P,i/n,(i+1)/n,{sd:sd0+i,w:len/n,fr:o.fr,brk:o.brk&&(o.brk===1||o.brk[i]),crk:o.crk||0,cu:o.cu,ch:o.ch});
 q(0,1,0,6,pvSh('#93a2a9',L));q(0,1,4.6,6,pvSh('#dfe8ea',L));q(0,1,94.6,100,pvSh(DZRGC.rail,L));q(0,1,94.6,95.8,'rgba(40,56,62,.45)');
 for(let i=0;i<=n;i++){const u=Math.min(1-pw,Math.max(pw,i/n));q(u-pw,u+pw,0,100,pvSh(DZRGC.post,L));q(u-pw,u-pw*.35,0,100,'rgba(255,255,255,.65)');q(u+pw*.55,u+pw,0,100,'rgba(40,56,62,.35)')}}
function dzrGlassDraw(g,w,c,pr){const a0=g.globalAlpha,hz=w.x1-w.x0>=w.y1-w.y0,F=w.S.filter(s=>!(s.nx<0&&!(c.x<w.x0)||s.nx>0&&!(c.x>w.x1)||s.ny<0&&!(c.y<w.y0)||s.ny>0&&!(c.y>w.y1)));
 const fr=w.fr!=null?w.fr:(w.fr=/cold/.test((dzrAt((w.x0+w.x1)/2+8,(w.y0+w.y1)/2)||{}).w||'')?1:0);
 for(const s of F){const end=Math.abs(s.bx-s.ax)+Math.abs(s.by-s.ay)<DZRT+3;if(end){const P=[pr(s.ax,s.ay,0),pr(s.bx,s.by,0),pr(s.bx,s.by,w.H),pr(s.ax,s.ay,w.H)];g.fillStyle=pvSh(DZRGC.post,dzrLit(s.nx,s.ny,1));g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();continue}
  // (the pane stands in the middle of the wall's thickness)
  const ax=hz?s.ax:(w.x0+w.x1)/2,bx=hz?s.bx:(w.x0+w.x1)/2,ay=hz?(w.y0+w.y1)/2:s.ay,by=hz?(w.y0+w.y1)/2:s.by;dzrGlassRun(g,ax,ay,bx,by,pr,{L:dzrLit(s.nx,s.ny,1),fr,brk:w.brk,crk:w.crk,cu:w.cu,ch:w.ch})}
 {const A=pr(w.x0,w.y0,w.H),B=pr(w.x1,w.y1,w.H);g.fillStyle='#1b2228';g.fillRect(A[0]-.6,A[1]-.6,B[0]-A[0]+1.2,B[1]-A[1]+1.2);g.fillStyle=DZRGC.cap;g.fillRect(A[0]+.8,A[1]+.8,B[0]-A[0]-1.6,B[1]-A[1]-1.6);g.fillStyle='rgba(74,190,150,.55)';if(hz)g.fillRect(A[0]+2,(A[1]+B[1])/2-.8,B[0]-A[0]-4,1.6);else g.fillRect((A[0]+B[0])/2-.8,A[1]+2,1.6,B[1]-A[1]-4)}
 g.globalAlpha=a0}
{const f0=pvGlassDraw;pvGlassDraw=function(g,w,c,pr){return dzrIs()?dzrGlassDraw(g,w,c,pr):f0(g,w,c,pr)}}
// this map's walls: glass as high as the walls
{const m0=pvMake;pvMake=function(d){const V=m0.apply(this,arguments);if(V&&d&&d.id===DZRID)for(const w of V.W)if(w.s=='sglass')w.H=DZRGLH;return V}}
