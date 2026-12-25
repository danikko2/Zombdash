//# world/s5-quarry.js — Overtime Quarry (map 25), first part: where the pit lies (one place for the code, the map script and the boss), the light of a white noon, the ground (Dec 25, 2026)
//# Its functions and constants start with qry / QRY (one global scope: two modules with the same name, and the later one silently wins). The map file is written by tools/gen/section5-quarry.js, which
//# reads the tables below. The further parts: s5-quarry-2.js the granite and the machines of the works · -3 the camp, the masons' yard, the loading place · -4 what moves: belts, crusher, trucks, blasting.
const QRYID='builtin-quarry',qryIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===QRYID&&!!HS.PV,qryOf=d=>!!d&&d.id===QRYID;
const qryErr=[];   // what went wrong while building or drawing (the suite wants none)
const qrySay=(w,e)=>{if(qryErr.length<30){const t=w+': '+(e&&e.message||e);if(!qryErr.includes(t)){qryErr.push(t);if(typeof console!='undefined'&&console.warn)console.warn('quarry '+t,e&&e.stack||'')}}};
const qryTx=(k,w,h,f)=>whTx('qry|'+k,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),f),qryT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;
const qryR=(a,b=0,c=0)=>pvHash(Math.round(a*7.3),Math.round(b*7.3),c+8101),qryV=v=>v.o&&v.o.vr!=null?+v.o.vr:qryR(v.x,v.y,1),qryMk=()=>typeof PVMD!='undefined'&&qryOf(PVMD)&&!!PVMD.pv&&!!PVPQ;   // (qryMk: while this map's picture is painted)
const qryMix=(a,b,k)=>{const A=cmLtRGB(a),B=cmLtRGB(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};

// ---------- the pit, in numbers (written as JSON: tools/gen/section5-quarry.js reads them from here) ----------
// ground that lies higher or lower: [id, x, y, width, depth, height, what it is]; a later kind lies over an earlier one (hill, bench, floor, ledge)
const QRYLV=[
["bench",1120,1240,1880,1560,-130,"bench"],["bnw",1030,1240,90,440,-130,"bench"],["bse",2330,2800,670,90,-130,"bench"],["bay",3000,1850,190,290,-130,"bench"],["bne",2800,1190,200,50,-130,"bench"],["floor",1360,1480,1400,1080,-260,"floor"],
["lgn",1480,1240,400,46,-65,"ledge"],["lgn2",2230,1240,250,40,-65,"ledge"],["lge",2950,2200,50,330,-65,"ledge"],["lgw1",1120,2690,150,110,-87,"ledge"],["lgw2",1120,2740,84,60,-44,"ledge"],
["lfn",1464,1480,190,42,-195,"ledge"],["lfe",2712,1750,48,200,-195,"ledge"],["lfse1",2620,2464,140,96,-217,"ledge"],["lfse2",2684,2510,76,50,-174,"ledge"],["lfw",1360,2060,40,110,-195,"ledge"],
["hn1",0,0,3630,128,100,"hill"],["hn2",3850,0,246,128,100,"hill"],["hn3",0,0,1240,44,200,"hill"],["hn4",1660,0,1500,60,200,"hill"],["hw",0,128,90,560,100,"hill"],["he1",3980,128,116,2900,100,"hill"],["he2",3900,128,80,420,100,"hill"],["he3",3920,1420,60,760,100,"hill"],["he4",4040,128,56,2300,200,"hill"]
];
// slopes and stairs: [id, x, y, width, depth, the way it goes down, height at its top, at its foot, what it is made as]
const QRYRP=[
["rampA",700,1880,420,230,"e",0,-130,"road"],["rampB",2360,1480,400,230,"w",-130,-260,"road"],["beltlow",1360,1480,104,260,"s",-130,-260,"belt"],["belttop",1360,980,104,260,"s",0,-130,"belt"],
["s1",1360,2190,150,100,"e",-130,-260,"iron"],["s2",2240,2410,100,150,"n",-130,-260,"stone"],["s3",2610,2020,150,100,"w",-130,-260,"iron"],
["t1",1720,2800,100,150,"n",0,-130,"stone"],["t2",3000,1400,150,100,"w",0,-130,"iron"],["t3",2520,1090,100,150,"s",0,-130,"iron"],["t4",3000,2560,150,100,"w",0,-130,"stone"],["t5",970,2590,150,100,"e",0,-130,"iron"]
];
// the boss's arena: the free floor [x0, y0, x1, y1]; its granite that never breaks [middle x, middle y, across, deep, high, look]; the gravel hill he sleeps under [x, y, across, deep]
const QRYPIT=[1386,1506,2734,2534];
const QRYROCK=[[1740,1590,150,100,130,"cliff"],[2520,1860,140,120,150,"cliff"],[1700,2130,130,130,120,"stack"],[2400,2170,150,100,110,"stack"],[2050,2360,180,100,140,"cliff"],[2570,2375,130,120,120,"stack"]];
const QRYHILL=[2060,1980,330,230];
// the marked rock faces: x, y of the charge, r how far it reaches, px, py its plunger box
const QRYCH=[{"x":1450,"y":1800,"r":170,"px":1745,"py":1890},{"x":2180,"y":1545,"r":170,"px":2320,"py":1770},{"x":1890,"y":2480,"r":170,"px":1590,"py":2300}];
// where the nose hangs, and where it comes down
const QRYNOSE=[2050,1690];

// ---------- white noon ----------
// The sun stands nearly overhead: everything keeps its colour, light stone is almost white, shadows are short, hard and blue. (Not in the editor's list of times.)
CMLTI.whitenoon={id:'whitenoon',n:'White noon',d:'The sun straight above: bleached stone, short hard shadows (Overtime Quarry).',mul:'#fffdf6',scr:'255,250,232',sa:.045,lit:.05,def:.6};CST.whitenoon={L:.34,a:.6};
// how far a thing's shadow reaches for each unit of its height, on this map only (PVSK is everybody's: it goes back for the next map)
const QRYSK=[.44,.17],QRYSK0=[PVSK[0],PVSK[1]];function qryNoon(on){const S=on?QRYSK:QRYSK0;PVSK[0]=S[0];PVSK[1]=S[1]}
{const b0=cmBuild;cmBuild=function(d){qryNoon(qryOf(d));return b0.apply(this,arguments)}}
{const s0=pvpShadow;pvpShadow=function(g,S,k=1,al=.3){return s0(g,S,k,al===.3&&typeof PVMD!='undefined'&&qryOf(PVMD)?.46:al)}}

// ---------- the ground ----------
// painted by Landfall's ground (s5-beach.js: kinds of ground that wander into each other), with the quarry's own kinds; the jungle at its edge is Landfall's too
LFLIDS.add(QRYID);
Object.assign(LFLMAT,{
 // trodden, bleached dust: what everything here is covered with
 qdust:[['#d2c199','#dacaa3','#e1d3af','#e8dcbc'],(q,at)=>{at(760,1,(x,y,r,s)=>spR(q,['#c4b288','#efe5ca','#cbb98f','#dfd0ab'][Math.floor(s*4)],x,y,1+Math.floor(r*3),1));at(46,2,(x,y,r)=>{spR(q,'#b6a37a',x,y+2,3+r*3,1);spR(q,r<.5?'#f2ead5':'#cfc4ae',x,y,3+r*2,2)});at(16,3,(x,y)=>{spR(q,'#a8966e',x,y+3,7,1);spR(q,'#c9beaa',x,y,6,3);spR(q,'#e9e2d2',x,y,5,1)})}],
 // the haul roads: rolled hard and pale by the trucks
 qhaul:[['#ddcfae','#e4d8ba','#eadfc5','#f0e7d1'],(q,at)=>{at(620,1,(x,y,r,s)=>spR(q,['#d0c19b','#f6efdd','#d8caa6'][Math.floor(s*3)],x,y,2+Math.floor(r*4),1));at(26,2,(x,y)=>{spR(q,'#c2b28b',x,y+1,3,1);spR(q,'#f8f2e2',x,y,2,1)})}],
 // the pit's floor: sawn granite, swept by the wind, grains of mica in it
 qsawn:[['#cfc8bb','#d6cfc3','#dcd6ca','#e2ddd2'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#8f887c','#f4f0e7','#c2b8a8','#dcc2b0','#aaa294'][Math.floor(s*5)],x,y,1+(r>.8?1:0),1));for(let y=0;y<256;y+=8)for(let x=0;x<256;x+=2)if(pvHash(x>>3,y,8111)<.72)spR(q,pvHash(x,y,8112)<.5?'rgba(120,110,96,.13)':'rgba(255,253,246,.2)',x,y+(pvHash(x>>5,y,8113)<.5?0:1),2,1);at(60,2,(x,y)=>{spR(q,'rgba(120,108,92,.3)',x,y+1,3,1);spR(q,'#efe9dd',x,y,2,1)})}],
 // the bench: broken, not sawn, rougher and a shade darker
 qgran:[['#bdb5a6','#c6beb0','#cfc8bb','#d8d1c5'],(q,at)=>{at(1500,1,(x,y,r,s)=>spR(q,['#7f786d','#ece6da','#b2a898','#cfb3a0','#9c9486'][Math.floor(s*5)],x,y,1+(r>.75?1:0),1));at(54,2,(x,y,r)=>{let u=x,v=y;for(let i=0;i<5+r*7;i++){spR(q,'rgba(96,86,74,.5)',u,v,2,1);u+=2;v+=Math.floor(pvHash(x+i,y,8114)*3)-1}});at(40,3,(x,y)=>{spR(q,'rgba(92,82,70,.5)',x-1,y+4,8,2);spR(q,'#b1a999',x,y,7,4);spR(q,'#e6e0d4',x,y,6,1)})}],
 // the works' yard: crushed stone
 qgrit:[['#a9a294','#b2ab9d','#bbb4a7','#c4beb1'],(q,at)=>{at(2300,1,(x,y,r,s)=>{const c=['#8d8678','#d6d0c4','#a0988a','#c9bfae','#7d776b'][Math.floor(s*5)];spR(q,'rgba(70,62,54,.35)',x,y+1,2+r*2,1);spR(q,c,x,y,1+Math.floor(r*3),1+(r>.6?1:0))})}],
 // where things grew once: dry, yellow
 qdry:[['#bfae72','#c7b77d','#cfc08a','#d6c998'],(q,at)=>{at(900,1,(x,y,r,s)=>spR(q,['#ab9a5e','#ded1a3','#b9a868','#a3a060'][Math.floor(s*4)],x,y,1,2+Math.floor(r*3)));at(90,2,(x,y,r)=>{for(const[a,b]of[[0,0],[2,-1],[4,1]])spR(q,r<.5?'#98903f':'#b5a552',x+a,y+b,1,4)});at(30,3,(x,y)=>{spR(q,'#a8966e',x,y+2,4,1);spR(q,'#ece2c6',x,y,3,2)})}],
 // grey cement that got away and set
 qcem:[['#9d9a94','#a5a29c','#adaaa4','#b5b2ac'],(q,at)=>{at(500,1,(x,y,r,s)=>spR(q,['#8f8c86','#c2bfb8','#a19e97'][Math.floor(s*3)],x,y,2+Math.floor(r*5),1));at(30,2,(x,y,r)=>{let u=x,v=y;for(let i=0;i<6+r*10;i++){spR(q,'rgba(70,68,64,.55)',u,v,1,1);u+=1;v+=Math.floor(pvHash(x+i,y,8115)*3)-1}})}],
 // the hill's top, where nobody has cut yet: dry scrub over rock
 qscrub:[['#8d8a5c','#989565','#a4a06f','#b0aa7c'],(q,at)=>{at(900,1,(x,y,r,s)=>spR(q,['#76764a','#c2ba8c','#67703f','#a89c6a'][Math.floor(s*4)],x,y,1,2+Math.floor(r*4)));at(60,2,(x,y)=>{spR(q,'#6d6a4c',x,y+3,8,2);spR(q,'#b8b0a0',x,y,7,3);spR(q,'#d6cfc0',x,y,6,1)});at(40,3,(x,y)=>{spR(q,'#4e5a30',x,y+3,9,3);spR(q,'#66763e',x+1,y,7,4);spR(q,'#80904e',x+2,y,4,1)})}]});
for(const k of['qdust','qhaul','qsawn','qgran','qgrit','qdry','qcem','qscrub'])if(LFLML[k]==null){LFLML[k]=LFLMN.length;LFLMN.push(k);LFLMO[k]='builtin-quarry'}
Object.assign(LFLFLAT,{qdust:'#dfd0ab',qhaul:'#e8dcc0',qsawn:'#d9d3c7',qgran:'#cbc4b6',qgrit:'#b6afa1',qdry:'#cabb82',qcem:'#a8a59f',qscrub:'#9d9969'});
LFLGK.push(['qdust','White dust'],['qhaul','Haul road'],['qsawn','Sawn granite'],['qgran','Broken granite'],['qgrit','Crushed stone'],['qdry','Dry grass'],['qcem','Spilled cement'],['qscrub','Scrub over rock']);
// what a foot falls on (0 grass, 1 soft, 2 dirt, 3 wood, 4 hard: LFLSFK, s5-beach-8.js)
if(typeof LFLSFK!='undefined')Object.assign(LFLSFK,{qdust:2,qhaul:2,qsawn:4,qgran:4,qgrit:2,qdry:1,qcem:4,qscrub:1});
// the pit's levels, with straight edges, over what the map file laid; then its slopes
LFLXG.push((put,d)=>{if(!qryOf(d))return;const b=(a,k)=>put([[a[1],a[2]],[a[1]+a[3],a[2]],[a[1]+a[3],a[2]+a[4]],[a[1],a[2]+a[4]]],1,0,1,k,0),K={hill:'qscrub',bench:'qgran',floor:'qsawn',ledge:'qsawn'};for(const s of['hill','bench','floor','ledge'])for(const a of QRYLV)if(a[6]==s)b(a,K[s]);for(const a of QRYRP)b(a,a[8]=='road'?'qhaul':'qgran')});
// of Landfall's life only the jungle, the pond and the ground come along: no hens, no terns, no quakes, no ash, no picture of the arrival, no glow of the volcano, no look up at its hill
const QRYCALM={k:0};
{const b0=cmBuild;cmBuild=function(d){const q=qryOf(d),C=QRYCALM;if(q&&!C.k){C.k=1;C.glow=LFLE.glow;C.ar=Object.assign({},LFLAR);LFLE.glow=0;for(const k in LFLAR)if(typeof LFLAR[k]=='number')LFLAR[k]=0}else if(!q&&C.k){C.k=0;LFLE.glow=C.glow;Object.assign(LFLAR,C.ar)}return b0.apply(this,arguments)}}
LFLMKS.push((V,d)=>{if(!qryOf(d))return;V.LFAN=null;V.LFSH=[];V.LFWB=[];V._bt=1e9});
LFLTK.push(()=>{if(!qryIs())return;LFLTN.next=1e9;if(LFLTN.L.length)LFLTN.L=[];LFLQK.next=1e9;LFLAV.t=-1;HS.PV._bt=1e9});
{const c0=camT;camT=function(p){if(!qryIs())return c0.apply(this,arguments);const y=LFLCM.y0;LFLCM.y0=-1e9;try{return c0.apply(this,arguments)}finally{LFLCM.y0=y}}}
