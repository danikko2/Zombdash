//# bosses/doug-survivor.js — Doug among your survivors (number 32): his row in each of the shared tables, his picture for the rig, his perk Blasting Licence and his hard hat (Dec 25, 2026)
// The tables themselves stay as they are (data/tables.js, ui/map-and-survivor-select.js, progress/mastery.js, progress/survivor-unlocks.js, bosses/survivors.js, campaign/custom-campaign.js, chars/rig.js):
// his rows are put in here, by number, so that several survivors can be added at once without touching the same lines. Anything that reads a table while the game is loading must come after this module.
{const S_=32;
 // (a number before him that nobody has taken yet: a stand-in, never to be unlocked, so that the lists have no hole in them; whoever takes it writes over it)
 for(let i=CH.length;i<S_;i++){CH[i]=Object.assign({},CH[30],{n:'Survivor '+i});CHD[i]='Nobody knows yet.';SPK[i]={n:'—',d:'—'};TT[i]=TT[30].slice();SCH[i]=SCH[30].map(q=>q.slice());PS[i]=PS[0];HLA[i]=HLA[0]}
 CH[S_]={n:'Doug',c:'#ef7d22',hp:8,sp:.9,w:2,cost:0};
 CHD[S_]='Site foreman. Eleven years without a sick day, forty bathrooms behind schedule. Slow, solid, and licensed to blow things up.';
 SPK[S_]={n:'Blasting Licence',d:'His explosions reach a quarter further and hit a quarter harder, and what he blasts never hurts a friend. His hard hat takes the first hit of every wave.'};
 TT[S_]=['Trainee','Licensed Blaster','Site Foreman','Doug the Load-Bearing','Is It Lunch?'];
 SCH[S_]=[['k',1500],['m',150],['b',8],['w',25],['hw',20]];
 CRCYC[S_]=78;CRBR[S_]=100;PS[S_]=PS[0];HLA[S_]=HLA[0];UNM[S_]=25;MUN[25]=S_;
 // on his own map he sits in Tiny (DUGE); anywhere else he walks and shoots
 SVS[S_]={hp:800,sp:74,w:'sg',cd:1.5,pd:170};
 CCNOT[S_]='sleeps in his excavator under the gravel hill of Overtime Quarry and fights among its granite';
 // modelled and painted by tools/gen/survivors/doug.js (hard hat, walrus moustache, safety vest over a belly, tan boots), his walk by drawn/doug.js; a 44 x 54 cell, chin at row 27, shoulders at row 30; sleeves rolled up
 CRDEF.doug={ci:S_,src:'data:image/png;base64,{{asset:chars/doug.png}}',j:{{json:assets/chars/doug.json}},chest:1,head:27,
  arm:{up:4.2,lo:4.1,r:1.5,m:pxC('#56647a'),l:pxC('#74869c'),fm:pxC('#3c4654'),fl:pxC('#56647a'),fore:{m:pxC('#b9653c'),l:pxC('#dd8656'),fm:pxC('#8e4428'),fl:pxC('#b9653c')}},
  hand:pxC('#dd8656'),handD:pxC('#8e4428'),jacket:[216,100,26],lamp:{y:9,x:[['r',-1],3,0,-3,['l',1],null,null,null]}}}
// ================= Blasting Licence =================
// × for an explosion of p's
const dugLic=p=>sPk(p,32)?Math.max(1,+DUGE.pkX||1):1;
// what he sets off (the quarry's charges: world/s5-quarry-4.js asks) hurts neither him nor his friends
const dugLicOK=by=>!!by&&sPk(by,32);
{const b0=boom;boom=function(x,y,d){const k=dugLic(P);if(k<=1)return b0.apply(this,arguments);const r=b0.call(this,x,y,d*k);for(const z of zs.slice()){if(!(z.hp>0)||z.alt>4)continue;const q=(z.hr||ZT[z.t].hr||ZT[z.t].r)+38,e=Math.hypot(z.x-x,z.y-y);if(e>=q&&e<q*k)hurt(z,d*k,(z.x-x)*4,(z.y-y)*4)}rg.push({x,y,l:.34,m:.34,r:72*k,c:'#ff9a2e'});return r};for(const q in b0)boom[q]=b0[q]}
{const b0=bbBlow;bbBlow=function(c){const k=dugLic(c&&c.o),W_=c&&WP[c.g];if(k<=1||!W_)return b0.apply(this,arguments);const o=[W_.br,W_.bs,W_.bx];W_.br*=k;W_.bs*=k;W_.bx*=k;try{return b0.apply(this,arguments)}finally{[W_.br,W_.bs,W_.bx]=o}}}
// ================= the hard hat =================
{const n0=nextWave;nextWave=function(){const r=n0.apply(this,arguments);for(const p of PL)p.dgh=sPk(p,32)&&DUGE.pkH>0?1:0;return r}}
{const a0=arm;arm=function(d){if(d>0&&P&&P.dgh){P.dgh=0;FT.push({x:P.x,y:P.y-30,t:'DING! HARD HAT',c:'#ffd84a',l:1.1});sfx('dughat',P.x,P.y,1);for(let i=0;i<8;i++)pt.push({x:P.x+rnd(-6,6),y:P.y-20,vx:rnd(-130,130),vy:-rnd(40,170),l:.35,c:i%2?'#ffffff':'#ffd84a'});return 0}return a0.apply(this,arguments)}}
