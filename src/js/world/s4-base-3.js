//# world/s4-base-3.js — The Military Base in the 2.5D view, part 3: what stands in the rooms, and the registrations (Dec 23, 2026)
//# Its functions and constants start with glk / GLK. Parts 1 and 2: s4-base.js, s4-base-2.js.
// ================= the registrations =================
// kinds of this base alone. x, y of a big piece in the map file is its middle (d 0); the smaller ones stand on their front edge as everywhere
const glkReg=(k,n,m,o)=>spReg(k,Object.assign({n:n+' (Military Base)',cat:'military',m,d:0},o));
glkReg('glkcargo','Cargo plane, high wing',glkCargo,{w:450,h:440,c:[400,60]});
glkReg('glkjet','Jet fighter',glkJet,{w:200,h:140,c:[180,40]});
glkReg('glkblack','Black prototype under its cover',glkBlack,{w:230,h:200,c:[180,120]});
glkReg('glkheli','Transport helicopter',glkHeli,{w:240,h:240,c:[150,50],pc:[['#5f6b4a','Olive'],['#8b8468','Sand']]});
s4Own('base',{glkcargo:[glkCargo,0,{b:[-206,-34,228,34],s:1}],glkjet:[glkJet,0,{bs:[[-98,-22,104,22],[-46,-70,-10,70]],s:1,so:1}],glkblack:[glkBlack,0,{bs:[[-100,-96,-20,96],[-20,-50,30,50],[30,-16,116,16]],s:1}],glkheli:[glkHeli,0,{bs:[[-60,-28,86,28],[-150,-8,-60,8]],s:1}]});
glkReg('glksaucer','Flying saucer on its cradle',glkSaucer,{w:300,h:300,c:[250,180],lt:[{dx:0,dy:0,r:250,i:.55,c:'#9affe4',ng:1},{dx:-14,dy:150,r:130,i:.95,c:'#5affc8',f:'glow'}]});
glkReg('glkbits','Pieces of something not from here (small, from .5 big)',glkBits,{w:50,h:36,c:0,lt:[{dx:0,dy:2,r:44,i:.5,c:'#7dffd8',f:'glow'}]});
glkReg('glkshard','Torn rim of a crashed saucer (in the furrow)',glkShard,{w:250,h:100,c:[230,50],lt:[{dx:24,dy:44,r:170,i:.7,c:'#7dffd8',f:'glow'}]});
glkReg('glkcrater','Crater with what is left of its heart',glkCrater,{w:370,h:370,c:[330,220],lt:[{dx:0,dy:0,r:250,i:.95,c:'#6affd0',f:'glow'}]});
s4Own('base',{glksaucer:[glkSaucer,0,{bs:[[-52,-122,52,122],[-122,-52,122,52],[-92,-92,92,92],[122,-22,256,22]],s:1}],glkbits:[glkBits,0,o=>(o.vr!=null?+o.vr:0)>=.5?{b:[-28,-16,28,16],s:1,so:1}:{b:[-1,-1,1,1],s:0}],glkshard:[glkShard,0,{b:[-124,-44,124,40],s:1}],glkcrater:[glkCrater,0,{c:[0,0,168],s:1,so:1}]});
glkReg('glkdome','Radar dome',glkDome,{w:200,h:240,c:[150,120]});
glkReg('glkdish','Big radar dish',glkDish,{w:180,h:200,c:[96,84]});
glkReg('glkguard','Guard tower (searchlight on its roof)',glkGuard,{w:80,h:190,c:[64,60],lt:[{dx:0,dy:30,r:110,i:.6,c:'#ffe2a8',ng:1}]});
glkReg('glkctower','Control tower',glkCtower,{w:130,h:260,c:[110,100],lt:[{dx:0,dy:72,r:120,i:.6,c:'#ffe0a0'}]});
glkReg('glkrocket','Rocket on its stand',glkRocket,{w:70,h:220,c:[68,52]});
s4Own('base',{glkdome:[glkDome,0,{c:[0,0,82],s:1}],glkdish:[glkDish,0,{b:[-46,-40,46,44],s:1}],glkguard:[glkGuard,0,{b:[-32,-32,32,32],s:1}],glkctower:[glkCtower,0,{b:[-50,-48,50,48],s:1}],glkrocket:[glkRocket,0,{b:[-34,-26,34,26],s:1}]});
glkReg('glkhill','Hill with the mouth of a tunnel',glkHill,{w:330,h:400,c:[310,370],lt:[{dx:10,dy:206,r:170,i:.85,c:'#ffb050'}]});
glkReg('glkbunk','Ammunition bunker under a mound (shut, ajar, open)',glkBunk,{w:170,h:150,c:[150,120],lt:[{dx:0,dy:88,r:92,i:.75,c:'#ffd890'}]});
glkReg('glktankf','Fuel tank, big and round',glkTank,{w:150,h:200,c:[120,120]});
glkReg('glkwater','Water tower',glkWater,{w:110,h:200,c:[90,90]});
glkReg('glktrafo','Transformer (from .5: burnt, smoking)',glkTrafo,{w:90,h:100,c:[84,60]});
glkReg('glkframe','Substation frame with its insulators',glkFrame,{w:230,h:160,c:0});
s4Own('base',{glkhill:[glkHill,0,{bs:[[-150,-212,150,150],[-66,150,86,164],[-84,150,-62,192],[84,150,104,192]],s:1}],glkbunk:[glkBunk,0,{bs:[[-72,-62,72,56],[-60,56,-46,82],[46,56,60,82]],s:1}],glktankf:[glkTank,0,{c:[0,0,63],s:1}],glkwater:[glkWater,0,{c:[0,0,46],s:1}],glktrafo:[glkTrafo,0,{b:[-42,-30,42,30],s:1}],glkframe:[glkFrame,0,{bs:[[-112,-12,-88,12],[88,-12,112,12]],s:1}]});
glkReg('glkpower','Ground power unit',glkPower,{w:80,h:50,c:[64,34]});
glkReg('glktug','Aircraft tow tractor',glkTug,{w:90,h:56,c:[80,48]});
glkReg('glkbombs','Weapons trolley (missiles, from .5 bombs)',glkBombs,{w:90,h:40,c:[80,30]});
glkReg('glksteps','Boarding steps on wheels',glkSteps,{w:90,h:80,c:[84,38]});
glkReg('glkedge','Taxiway edge light (blue, from .5 amber)',glkEdge,{w:14,h:14,c:0});
glkReg('glkcrate','Labelled crates (long, stacked, open and shining, steel case)',glkCrate,{w:84,h:70,c:[70,44]});
glkReg('glktank','Battle tank',glkTankv,{w:190,h:90,c:[140,80],pc:GLKTC});
glkReg('glkscrap','Aircraft scrap (fuselage, wings, fin, engine, nose)',glkScrap,{w:130,h:80,c:[110,60]});
glkReg('glktent','White field laboratory tent',glkTent,{w:110,h:140,c:[92,124],lt:[{dx:0,dy:80,r:104,i:.8,c:'#ffd79a',ng:1}]});
glkReg('glksign','Base sign on two posts (your text; | starts a new line)',glkSign,{w:70,h:90,c:[60,8],pc:GLKSC,txt:90,dt:'WARNING|RESTRICTED|AREA'});
s4Own('base',{glkpower:[glkPower,0,{b:[-31,-18,31,18],s:1,so:1}],glktug:[glkTug,0,{b:[-39,-24,39,24],s:1,so:1}],glkbombs:[glkBombs,0,{b:[-44,-15,44,15],s:1,so:1}],glksteps:[glkSteps,0,{b:[-37,-19,46,19],s:1}],glkedge:[glkEdge,0,{b:[-1,-1,1,1],s:0}],
 glkcrate:[glkCrate,0,o=>{const r=o.vr!=null?+o.vr:0;return{b:r<.25?[-40,-20,40,20]:r<.5?[-28,-23,28,23]:r<.75?[-33,-22,33,22]:[-31,-19,31,19],s:1,so:r<.25||r>=.75?1:0}}],
 glktank:[glkTankv,0,{bs:[[-70,-39,70,39]],s:1}],glkscrap:[glkScrap,0,o=>{const k=Math.min(4,Math.floor((o.vr!=null?+o.vr:0)*5));return{b:[[-58,-34,58,34],[-86,-32,88,32],[-37,-19,37,19],[-51,-25,47,25],[-60,-28,64,28]][k],s:1}}],glktent:[glkTent,0,{b:[-46,-61,46,62],s:1}],glksign:[glkSign,0,{b:[-28,-6,28,4],s:1}]});
// the field lamps burn a little softer here: it is evening, not night
for(const k of['ltower','ltowerf','worklight'])if(TPLTM[GLKID][k])TPLTM[GLKID][k]=TPLTM[GLKID][k].map(q=>Object.assign({},q,{i:(q.i==null?1:q.i)*(k=='worklight'?.62:.70),r:q.r*(q.r>300?.82:1)}));
