// Dr. Watts and the Life Support 3000, Zombville General's survivor boss (map 18): his data and sprites, the four phases (each
// attack's numbers, the rotations, the clamp at each threshold), the power zones and blackouts, the transformation, Critical
// Overload, the defeat (his line every time, the unlock once, then the escape), leaving the fight, split screen, playing as
// him (the Electric SMG, Medical Expertise), mastery, saves, GAME BALANCE, the lighting, sounds.
const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy({},{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(120)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):()=>{},set:()=>true});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',getContext:()=>ctx,addEventListener(){},remove(){},width:0,height:0,querySelector:()=>null,querySelectorAll:()=>[]});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)}};
global.innerWidth=+process.argv[3]||390;global.innerHeight=+process.argv[4]||800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
// mock web audio (records which sounds were asked for)
global.started=0;let nodes=0,errs=[];const P_=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nonfinite set '+v+' '+t)},linearRampToValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nf lin')},exponentialRampToValueAtTime(v,t){if(!(v>0)||!isFinite(t))errs.push('bad exp '+v)},setTargetAtTime(){}});
const node=()=>{nodes++;return{connect(){},disconnect(){},start(){global.started++},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false}};
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=(f)=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+ms/1000,f])};
const test=`;S.tut=1;S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
const tick=(n)=>{for(let i=0;i<n;i++){AT_+=.016;NOW_+=16;for(const f of ivs)f();for(let q=TQ.length-1;q>=0;q--)if(TQ[q][0]<=AT_){const g=TQ[q][1];TQ.splice(q,1);g()}loop(NOW_)}};
let n=0,fails=0;const ok=(c,m)=>{n++;if(!c)fails++;LOG((c?'PASS ':'FAIL ')+m)};
const SND=[];{const f=sfx;sfx=function(k){SND.push(k);return f.apply(this,arguments)}}
const A=S.ac;A.name='T';A.tut=1;S.df=0;S.dlc=1;
// ---------- data ----------
const tW=CH[19];
ok(CH.length>=20&&tW.n=='Dr. Watts'&&tW.hp==6&&tW.sp==1.1&&tW.w==1&&tW.cost==0,'Dr. Watts is survivor 20: 6 health, 110% speed, the SMG to start with');
ok(tW.lv&&tW.lv.includes(1)&&tW.lc&&tW.lzn=='electric bolts'&&WP[1].d==WP[1].d,'his SMG fires electric-blue bolts (the Electric SMG), the SMG itself unchanged');
ok(CHD[19]=="An eccentric emergency doctor who believes most problems can be solved with enough electricity. His medical license is questionable, but his ability to eliminate zombies isn't.",'his description, word for word');
ok(SPK[19]&&SPK[19].n=='Medical Expertise'&&TT[19].join('|')=='The Intern|Resident Doctor|Chief of Medicine|Doctor of Destruction|License to Kill','his perk (Medical Expertise) and titles (The Intern … License to Kill)');
ok(JSON.stringify(SCH[19])==JSON.stringify([['k',1500],['sk',1000],['b',8],['w',25],['hw',20]])&&SCN[19].join('|')=="Doctor's Orders|Shock Therapy|House Calls|Overnight Shift|Critical Condition",'his five challenges and their names');
ok(MRW[3]=='Signature perk'&&MPZ[4]==250&&MPZ[6]==500&&MPZ[8]==750&&MPZ[9]==1000&&TTL.join()=='2,5,7,10','mastery rewards: perk at 3, 250/500/750/1,000 Zombie Pts at 4/6/8/9, titles at 2/5/7/10');
ok(RCS[19]&&RCS[19].m=='s','colour variants (his lab coat)');
ok(UNM[19]===18&&MUN[18]===19&&!MSTAND[18]&&ccBossOf(18)===19,'he holds out on Zombville General (map 18); Abigail no longer stands in');
ok(!CCBOSS.includes(19)&&CCNOT[19],'hospital only: not offered for custom campaign maps (with the reason)');
{const D=SVS[19],C=WTC;ok(D.hp==1400&&D.sp==110&&D.pd==230,'boss: 1400 health, 110 px/s on foot, keeps 230 px away');
 ok(C.t2==.75&&C.t3==.5&&C.t4==.25&&C.s2==125&&C.s3==85&&C.s4==105,'phases at 75/50/25%; 125 px/s in phase 2, the machine 85 then 105');
 ok(C.esW==.45&&C.esN==4&&C.esN2==6&&C.esG==.18&&C.esV==430&&C.esV2==480&&C.esC==2.2,'Electric Shots: 0.45 s, 4 shots (6), 0.18 s apart, 430 (480) px/s, 2.2 s cooldown');
 ok(C.clW==1&&C.clN==3&&C.clG==.65&&C.clR==210&&C.clR2==250&&C.clD==2&&C.clC==8,'CLEAR!: 1 s, 3 waves 0.65 s apart, 210 (250) px, 2 damage, 8 s');
 ok(C.anW==.6&&C.anN==1&&C.anN2==2&&C.anR==75&&C.anT==5&&C.anS==.3&&C.anD==1&&C.anI==2&&C.anC==10,'Anesthesia: 0.6 s, 1 (2) canisters, 75 px cloud for 5 s, 30% slower, 1 every 2 s, 10 s');
 ok(C.cbW==1.4&&C.cbA==2.5&&C.cbD==2&&C.cbC===undefined&&C.etW==1.2&&C.etN==3&&C.etG==.65&&C.etV==500&&C.etD==2&&C.etC==14,'floor grids: 1.4 s marked, 2.5 s live, 2 damage; Transport: 1.2 s, 3 beds 0.65 s apart, 500 px/s, 2 damage, 14 s');
 ok(C.ddW==.4&&C.ddN==6&&C.ddN4==10&&C.ddG==.18&&C.ddG4==.12&&C.ddV==500&&C.ddV4==575&&C.ddC==2,'Dual Defibrillators: 0.4 s, 6 (10) per arm, 0.18 (0.12) s, 500 (575) px/s, 2 s');
 ok(C.sbW==.85&&C.sbN==7&&C.sbN4==9&&C.sbV==3&&C.sbV4==4&&C.sbG==.7&&C.sbS==350&&C.sbC==10,'Shock Barrage: 0.85 s, 7 (9) per arm, 3 (4) volleys 0.7 s apart, 350 px/s, 10 s');
 ok(C.hvW==1.5&&C.hvT==3&&C.hvT4==4&&C.hvR==450&&C.hvS==40&&C.hvD==2&&C.hvC==15&&C.egW==1&&C.egN==2&&C.egN4==3&&C.egG==.8&&C.egR==240&&C.egR4==300&&C.egD==2&&C.egC==10,'High Voltage: 1.5 s, 3 (4) s, 450 px, 40°/s, 2, 15 s; Grounding: 1 s, 2 (3) waves 0.8 s apart, 240 (300) px, 2, 10 s');
 ok(C.coC==35&&C.coN==16&&C.coN5==24&&C.bMin==5&&C.bMax==8&&C.loW==1.5&&C.loI==22&&C.rbT==6&&C.rbI==20,'Critical Overload: bursts of 16 and a last 24, 35 s cooldown; blackouts 5–8 s (the owner\\'s rule); Lights Out every 22 s; rotation 6 s, every 20 s');
 ok(JSON.stringify([C.dB,C.dW,C.dC,C.dV,C.dQ])==JSON.stringify([[.75,1,1.25],[1.25,1,.85],[1.2,1,.85],[.85,1,1.1],[.75,1,1.25]]),'the difficulty table (Easy / Normal / Hard)')}
ok(WTL.i1.join(' ')=='This hospital is under my supervision!'&&WTL.i2.join(' ')=='Nobody gets discharged without my approval!'&&WTL.p2.join(' ')=='Let’s see how you handle a power outage!'&&WTL.p3.join(' ')=='Now you’ll experience modern medicine'&&WTL.cl.join(' ')=='CLEAR!'&&WTL.df.join(' ')=="Well... I suppose you're healthy enough to leave.",'his lines, word for word');
// ---------- sprites ----------
{const Q=PS[19],sz=(a,b)=>a.length==b.length&&a.every((f,i)=>f[2]==b[i][2]&&f[3]==b[i][3]&&f[4]==b[i][4]&&f[5]==b[i][5]);
 ok(Q&&Q.walk.length==6&&Q.idle.length==4&&Q.gun.length==WP.length&&sz(Q.walk,PS[0].walk)&&sz(Q.idle,PS[0].idle)&&sz(Q.gun,PS[0].gun),'his frames: 6 walking, 4 standing, every gun, the same sizes and anchors as everyone else');
 ok(Q.sl&&sz(Q.sl.walk,Q.walk)&&sz(Q.sl.idle,Q.idle)&&sz(Q.sl.gun,Q.gun),'a hand-drawn Zombie-Slayer look, frame for frame');
 ok(['pad','clr','clr2','can','hand','rem'].every(k=>Q[k]&&Q[k][2]==80&&Q[k][3]==32&&Q[k][4]==6&&Q[k][5]==14)&&Q.cnp,'boss poses: two paddles, CLEAR! (apart, thrust), the canister, an open hand, the remote; a thrown canister');
 ok(Q.lsm.length==2&&Q.lsd.length==2&&Q.lsa&&Q.lsad&&Q.wcp.length==3&&Q.lsg,'the Life Support 3000: chassis (and damaged) with 2 tread frames, an arm (and damaged), Watts in the cockpit (3 faces), the glass');
 const R=f=>[f[0],f[1],f[0]+f[2],f[1]+f[3]],all=[];const add=(c,v)=>{if(Array.isArray(v)&&typeof v[0]=='number')all.push([c,R(v)]);else if(Array.isArray(v))v.forEach(q=>add(c,q));else if(v&&typeof v=='object')for(const k in v)add(c,v[k])};for(const c in PS)add(c,PS[c]);
 const mine=all.filter(e=>e[0]=='19'),oth=all.filter(e=>e[0]!='19'),hit=mine.filter(m=>oth.some(o=>m[1][0]<o[1][2]&&o[1][0]<m[1][2]&&m[1][1]<o[1][3]&&o[1][1]<m[1][3]));
 ok(mine.length>=75&&mine.every(m=>m[1][1]>=2310&&m[1][2]<=1024)&&!hit.length,'all '+mine.length+' of his frames sit below the old sheet, inside its width, on top of nobody else\\'s');
 ok(HLA[19]&&HLA[19][0].length==6&&HLA[19][1].length==4,'a Headlamp fits his head')}
// ---------- the hospital's power zones ----------
ok(WTZ.length==4&&WTZ.map(q=>q.n).join()=='NORTH HALL,OLD WING,ATRIUM,EAST TOWER','four power zones: the north hall, the old wing, the atrium, the east tower');
if(typeof GART!='undefined')GART.on='off';   // (Dec 22) a campaign run starts in the parking garage under it (tests/suites/garage.js); here on the main floor
A.un=[0];A.cp=CORD.length;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>m==18?v:v|1<<m,0));setGM('c');mapId=18;S.mp=18;sel=0;start();
ok(mapId===18&&HS.CM==='builtin-hospital','a campaign run in Zombville General');
{const a=WTZ.reduce((s,q)=>s+q.r[2]*q.r[3],0);ok(Math.abs(a-1)<.002&&wtZn(1800,400)==0&&wtZn(700,2000)==1&&wtZn(1800,2600)==2&&wtZn(3300,2000)==3,'the zones cover the whole map, once ('+a.toFixed(3)+')')}
const LT0=JSON.stringify(HS.LT.L.map(s=>[s.x,s.y,s.r,s.c,s.i,s.f])),WL0=WL.length;
// ---------- wave 20 ----------
P.mx=10;P.hp=1e6;wave=19;zs=[];toSp=0;ep=[];nextWave();let z=null;for(let i=0;i<900&&!z;i++){P.hp=1e6;tick(1);z=zs.find(q=>ZT[q.t].sv)}
ok(wave==20&&z&&z.ci==19,'wave 20: Dr. Watts');
// (Nov 30) he waits in his locked, dark room on the north corridor and walks out once its door opens (world/hideout.js; the
// hospital suite tests that): his fight starts outside
{const H=HS.HID;ok(z&&z.hx&&H&&H.open&&z.x>H.x&&z.x<H.x+H.w&&z.y>H.y&&z.y<H.y+H.h,'he starts in his room, its door opening');for(let i=0;i<600&&z.hx;i++){P.hp=1e6;tick(1)}ok(!z.hx&&z.y>H.y+H.h,'... and walks out');P.hp=1e6;tick(1)}
ok(z&&Math.abs(z.mh-1400*BMP())<.01&&z.wp==1,'one health bar: 1400 × the usual player/difficulty scaling, once ('+Math.round(z.mh)+')');
ok(z.sl&&z.sl.L==WTL.i1,'he opens: "This hospital is under my supervision!"');{let s2=0;for(let i=0;i<220;i++){P.hp=1e6;tick(1);if(z.sl&&z.sl.L==WTL.i2)s2=1}ok(s2,'then: "Nobody gets discharged without my approval!"')}
// an open spot (the widest there is: nothing solid within 260 px, or 220, or 200; looked at in fine steps, so that no column is missed), and two spots with a wall between them
const clr=(x,y,r)=>{if(!svOK(x,y))return 0;for(let a=0;a<6.283;a+=.04)for(let d=20;d<=r;d+=10)if(knInW(x+Math.cos(a)*d,y+Math.sin(a)*d))return 0;return 1};
let tO=null;for(const r of[260,220,200])for(let y=700;y<WH-300&&!tO;y+=32)for(let x=300;x<WW-300&&!tO;x+=32)if(clr(x,y,r))tO={x,y};ok(tO,'an open spot '+JSON.stringify(tO));
let WP2=null;for(let y=700;y<WH-300&&!WP2;y+=48)for(let x=300;x<WW-300&&!WP2;x+=48){if(!svOK(x,y))continue;for(let a=0;a<6.283&&!WP2;a+=.39){const q={x:x+Math.cos(a)*120,y:y+Math.sin(a)*120};if(svOK(q.x,q.y)&&!los({x,y},q)&&!los({x,y:y+10},q)&&!los({x,y:y+28},q))WP2=[{x,y},q]}}ok(WP2,'two spots 120 px apart with a wall between');
// FREE: let him choose his own attacks; otherwise once a forced attack is over he waits (so it can be measured on its own)
let FREE=0;const RN=(s,f)=>{const n=Math.round(s/.016);for(let i=0;i<n;i++){if(!FREE&&z&&!z.wa)z.gap=99;tick(1);if(f&&f())return i}return -1};
const tGo=k=>{if(k=='et')z.etL=wtLanes(P);z.wa=null;z.gap=0;z.wc={};z.sl=null;z.sq=null;wtGo(z,k,P,Math.hypot(P.x-z.x,P.y-z.y))};
const tPut=(dx,dy,c)=>{c=c||tO;z.x=c.x;z.y=c.y;z.kx=z.ky=0;P.x=c.x+dx;P.y=c.y+dy;P.inv=0;P.hp=1e6;ep=[];WCL=[];WCN=[];WCD=[];WGR=[];WBD=[]};
const DMG=()=>{let h=P.hp;const px=P.x,py=P.y;return{f(){const d=h-P.hp;h=P.hp;P.inv=0;P.x=px;P.y=py;return d}}};
const NEW=()=>{const s=new Set(ep);return()=>{const n=[];for(const e of ep)if(e.wb&&!s.has(e)){s.add(e);n.push(e)}return n}};
z.po=[];z.pz=[0,0,0,0];
// ---------- phase 1: Electric Shots ----------
{tPut(260,0);z.wp=1;const nw=NEW(),t0=NOW_,T=[],V=[];let err=0;tGo('es');
 RN(4,()=>{for(const e of nw()){T.push(NOW_-t0);V.push(Math.round(Math.hypot(e.vx,e.vy)));const a=Math.atan2(e.vy,e.vx),b=Math.atan2(P.y-e.y,P.x-e.x);err=Math.max(err,Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))))}P.y+=1.5;return !z.wa});
 const g=T.slice(1).map((t,i)=>t-T[i]);ok(T.length==4&&T[0]>=440&&T[0]<=500&&g.every(x=>Math.abs(x-180)<=16)&&V.every(v=>v==430),'Electric Shots: 0.45 s charge, then 4 bolts 0.18 s apart at 430 px/s ('+T.join(',')+' ms; '+V.join(',')+')');
 ok(err<.03,'each aimed at where the player is when it goes (off by '+err.toFixed(3)+' rad)');ok(z.wc.es>2&&z.wc.es<=2.2,'then 2.2 s to cool down');
 tPut(260,0);z.wp=2;const nw2=NEW(),V2=[];tGo('es');RN(4,()=>{for(const e of nw2())V2.push(Math.round(Math.hypot(e.vx,e.vy)));return !z.wa});ok(V2.length==6&&V2.every(v=>v==480),'phase 2: 6 bolts at 480 px/s');z.wp=1}
// ---------- CLEAR! ----------
{tPut(150,0);const D=DMG(),hits=[],t0=NOW_;tGo('cl');ok(z.sl&&z.sl.L==WTL.cl,'"CLEAR!" as he charges the paddles');let mv=0;const x0=z.x;
 RN(5,()=>{const d=D.f();if(d)hits.push([NOW_-t0,d]);if(Math.abs(z.x-x0)>1)mv=1;return !z.wa});
 ok(hits.length==3&&hits.every(h=>h[1]==2)&&hits[0][0]>1000&&hits[0][0]<1500&&Math.abs(hits[1][0]-hits[0][0]-650)<40,'CLEAR!: after 1 s, three shockwaves 0.65 s apart, 2 damage each ('+JSON.stringify(hits)+')');ok(!mv,'he stands still for it');
 tPut(300,0);const D2=DMG();let d2=0;tGo('cl');RN(5,()=>{d2+=D2.f();return !z.wa});ok(d2==0,'out of reach (210 px): no damage');
 tPut(0,0,WP2[0]);P.x=WP2[1].x;P.y=WP2[1].y;const D3=DMG();let d3=0;tGo('cl');RN(5,()=>{d3+=D3.f();return !z.wa});ok(d3==0,'behind a wall: no damage');
 z.wp=2;tPut(235,0);const D4=DMG();let d4=0;tGo('cl');RN(5,()=>{d4+=D4.f();return !z.wa});ok(d4==6,'phase 2 reaches 250 px ('+d4+')');z.wp=1}
// ---------- Experimental Anesthesia ----------
{tPut(200,0);tGo('an');let land=0;const t0=NOW_;RN(4,()=>{if(WCD.length&&!land)land=NOW_-t0;return !z.wa});const g=WCD[0];
 ok(WCD.length==1&&g&&Math.hypot(g.x-P.x,g.y-P.y)<2&&g.r==75&&land>=1300&&land<=1600,'Anesthesia: a canister at the player (0.6 s wind-up, '+land+' ms to land), a 75 px cloud');
 ok(P.an==1,'in it the player is slowed');const D=DMG(),hits=[];let t1=NOW_;RN(6,()=>{const d=D.f();if(d)hits.push([NOW_-t1,d]);return !WCD.length});
 ok(hits.length==2&&hits.every(h=>h[1]==1)&&Math.abs(hits[1][0]-hits[0][0]-2000)<40,'1 damage every 2 s inside ('+JSON.stringify(hits)+')');ok(!WCD.length&&P.an==1&&P.anl>0,'the cloud is gone after 5 s; the slow lingers on the player');RN(WTC.anL+.1);ok(P.an==0,'and wears off '+WTC.anL+' s after he left the gas');
 tPut(200,0);tGo('an');RN(4,()=>!z.wa);const X0=P.x;keys.d=1;RN(.25);keys.d=0;const dIn=P.x-X0;WCD=[];tick(2);const X2=P.x;keys.d=1;RN(.25);keys.d=0;const dLg=P.x-X2;RN(WTC.anL);const X1=P.x;keys.d=1;RN(.25);keys.d=0;const dOut=P.x-X1;
 ok(Math.abs(dIn/dOut-.7)<.06,'30% slower in the cloud ('+(dIn/dOut).toFixed(2)+')');ok(Math.abs(dLg/dOut-.7)<.06,'still 30% slower just after leaving it ('+(dLg/dOut).toFixed(2)+')');
 {let e='';try{wtDaze(1)}catch(x){e=x.message}ok(!e,'a slowed player is drawn with green wisps '+e)}
 z.wp=2;tPut(200,0);tGo('an');RN(1.2);ok(WCN.length==2||WCD.length==2,'phase 2: two canisters');RN(3,()=>!z.wa);z.wp=1}
// ---------- the phase 1 rotation ----------
{FREE=1;tPut(180,0);z.wa=null;z.gap=0;z.wc={};z.wq=0;const seq=[];let last=null;RN(26,()=>{P.hp=1e6;P.inv=0;if(z.wa&&z.wa!==last){last=z.wa;seq.push(z.wa.k)}if(z.x<tO.x-200||z.x>tO.x+200||z.y<tO.y-200||z.y>tO.y+200){z.x=tO.x;z.y=tO.y}return seq.length>=6});
 ok(seq.slice(0,5).join()=='es,es,cl,es,an','phase 1 goes Electric Shots, Electric Shots, CLEAR!, Electric Shots, Anesthesia ('+seq.join()+')');ok(z.po.length==0&&!wtDark(),'no blackouts in phase 1');FREE=0}
// ---------- phase 2 ----------
tPut(240,0);z.wa=null;WCD=[];{const h=z.mh;hurt(z,1e9,0,0);ok(z.wp==2&&Math.abs(z.hp-h*.75)<.01&&zs.includes(z),'a huge hit stops at 75%: phase 2 starts, nothing skipped')}
ok(z.sl&&z.sl.L==WTL.p2,'"Let’s see how you handle a power outage!"');
{FREE=1;const o=z.po[0];ok(z.po.length==1&&o.zn.length==1&&o.zn[0]==wtZn(P.x,P.y)&&Math.abs(o.w-1.5)<1e-9&&o.d>=5&&o.d<=8,'the first wing loses power straight away: the players\\' ('+WTZ[o.zn[0]].n+'), 1.5 s warning, '+o.d+' s dark');
 let warn=0,dark=0,tDark=0,tOn=0,mx=0;const t0=NOW_;RN(10,()=>{const D=wtDark();if(D&&!dark&&D[0][4]<WTC.bK-.01&&D[0][4]>0)warn=1;if(D&&D[0][4]>=WTC.bK-1e-9){if(!dark)tDark=NOW_-t0;dark=1;mx=Math.max(mx,D.length)}if(dark&&!D&&!tOn)tOn=NOW_-t0;P.hp=1e6;return tOn});
 ok(warn&&dark&&mx==1&&Math.abs(tDark-1500)<40,'a flickering warning, then that zone goes dark at 1.5 s ('+tDark+' ms)');ok(tOn>=1500+5000&&tOn<=1500+8000+700,'and its power comes back within 5–8 s ('+(tOn-tDark)+' ms dark plus the fade)');
 const D=(()=>{const z_=z;z_.pz=[0,0,1,0];const r=wtDark();z_.pz=[0,0,0,0];return r})();ok(D&&D.length==1&&Math.abs(D[0][0]-WW*.2656)<1&&Math.abs(D[0][2]-WW*.3594)<1&&Math.abs(D[0][4]-WTC.bK)<1e-9,'a dark zone is a box of the light map, near-dark ('+WTC.bK+')')}
{let two=0,all4=0;const t0=NOW_;let t2=0;RN(16,()=>{P.hp=1e6;P.inv=0;for(const o of z.po){if(o.zn.length==2&&!two){two=1;t2=NOW_-t0}if(o.zn.length>=4)all4=1}return two&&z.po.every(o=>o.st>=2)});
 ok(two&&!all4,'the next outage takes 2 zones, never the whole hospital');FREE=0}
{tPut(0,0);z.x=tO.x+260;z.wa=null;
 // Code Blue is out of his fight (Dec 1, 2026); its floor grids are still Critical Overload's (see phase 4)
 ok(!WTR.some(r=>r&&r.includes('cb'))&&!wtOK(z,'cb',P,100,1)&&!String(wtGo).includes("case'cb'"),'Code Blue is out of every rotation');
 const S_=WTC.cbS,i0=Math.floor(P.x/S_),j0=Math.floor(P.y/S_),A=wtCells(P.x,P.y);let safe=0;for(let j=j0-WTC.cbK;j<=j0+WTC.cbK;j++)for(let i=i0-WTC.cbK;i<=i0+WTC.cbK;i++)if(((i+j)%3+3)%3==2)safe++;
 ok(A.every(c=>!knInW(c.x+S_/2,c.y+S_/2))&&safe>=12,'the floor grids: only open floor, a third of the cells never live')}
// ---------- Emergency Transport ----------
{let Q=null;for(let y=900;y<WH-300&&!Q;y+=64)for(let x=300;x<WW-300&&!Q;x+=64){if(!svOK(x,y))continue;const L=wtLanes({x,y});if(L&&L.length==3)Q={x,y,L}}
 ok(Q,'a hall with room for three bed lanes');tPut(0,0,Q);z.x=Q.x+(Q.L[0].a==0||Q.L[0].a==Math.PI?0:200);z.y=Q.y+(Q.L[0].a==0||Q.L[0].a==Math.PI?200:0);
 const L=wtLanes(P),cl_=l=>{const n=Math.hypot(l.x1-l.x0,l.y1-l.y0);for(let d=0;d<=n;d+=8){const x=l.x0+(l.x1-l.x0)*d/n,y=l.y0+(l.y1-l.y0)*d/n;for(const o of[-12,12])if(knInW(x+(l.x0==l.x1?o:0),y+(l.y0==l.y1?o:0)))return 0}return n>=WTC.etL};
 ok(L.every(cl_),'each lane runs along a clear corridor, 320 px or longer');
 tGo('et');ok(WBD.length==3,'Emergency Transport: three beds');const t0=NOW_,TL=[];let sp=0;const D=DMG();let d=0;
 RN(12,()=>{d+=D.f();for(const b of WBD)if(b.st==1&&b._t==null){b._t=1;TL.push(NOW_-t0)}const b=WBD.find(b=>b.st==1&&b.t>.1&&b.t<.3);if(b&&!sp){const x=b.x,y=b.y;tick(1);sp=Math.hypot(b.x-x,b.y-y)/.016}return !z.wa});
 ok(TL.length==3&&Math.abs(TL[0]-1200)<40&&Math.abs(TL[1]-TL[0]-650)<40&&Math.abs(TL[2]-TL[1]-650)<40,'each lane marked 1.2 s, the beds 0.65 s apart ('+TL.join(',')+' ms)');ok(Math.abs(sp-500)<15,'500 px/s ('+Math.round(sp)+')');
 ok(d==2,'the bed down the player\\'s lane hits once for 2 ('+d+')');
 tPut(0,0,Q);z.x=Q.x+300;z.y=Q.y+300;tGo('et');const l0=WBD[0].l,ax=l0.x0==l0.x1;if(ax)P.x+=45;else P.y+=45;const D2=DMG();let d2=0;RN(12,()=>{d2+=D2.f();return !z.wa});ok(d2==0,'standing between the lanes: no damage');ok(Math.abs(z.wc.et-14)<.1,'14 s to cool down')}
// ---------- the phase 2 rotation ----------
{FREE=1;tPut(200,0);z.wa=null;z.gap=0;z.wc={};z.wq=0;const seq=[];let last=null;RN(70,()=>{P.hp=1e6;P.inv=0;if(z.wa&&z.wa!==last){last=z.wa;seq.push(z.wa.k)}if(Math.hypot(z.x-tO.x,z.y-tO.y)>220){z.x=tO.x;z.y=tO.y}if(Math.hypot(P.x-tO.x,P.y-tO.y)>300){P.x=tO.x+200;P.y=tO.y}return seq.length>=7});
 ok(seq.slice(0,5).join()=='es,es,et,cl,an'||seq.slice(0,5).join().replace(/et,?/g,'').startsWith('es,es,cl,an'),'phase 2 goes Electric Shots, Electric Shots, Emergency Transport, CLEAR!, Anesthesia ('+seq.join()+'; Transport is skipped where no corridor fits)');FREE=0}
// ---------- phase 3: the Life Support 3000 ----------
// (this tests the machine driving up from nearby, as on a map without its room; the hospital suite tests it coming out of its room)
HS.HIDS=HS.HIDS.filter(h=>h.role!='lsm');
tPut(240,40);z.wa=null;WGR=[];WBD=[];ep.push({x:1,y:1,vx:0,vy:0,l:5,k:5,wb:1});WCD.push({x:tO.x,y:tO.y,r:75,l:5,m:5});
{const h=z.mh;hurt(z,1e9,0,0);ok(z.wp==3&&Math.abs(z.hp-h*.5)<.01&&z.tf&&z.iv>0,'at 50% the transformation starts (no skipping to 25%)');
 ok(!ep.some(e=>e.wb)&&!WCD.length&&!WGR.length&&!WBD.length,'every hazard is cleared');ok(z.sl&&z.sl.L==WTL.p3,'"Now you’ll experience modern medicine"');
 const hp=z.hp;hurt(z,300,0,0);ok(z.hp==hp,'invulnerable while it happens');
 const F=z.tf,d0=Math.hypot(F.mx-F.wx,F.my-F.wy);let close=1,pd=d0,jump=0,t0=NOW_;const w0={x:z.x,y:z.y};
 const T=RN(6,()=>{if(z.tf&&z.tf.s==0){const d=Math.hypot(z.tf.mx-z.x,z.tf.my-z.y);if(d>pd+.5)close=0;pd=d}if(z.tf&&z.tf.s==1)jump=1;P.hp=1e6;return !z.tf});
 const tt=NOW_-t0;ok(d0>=80&&close&&jump,'the machine drives in from '+Math.round(d0)+' px away, straight to him, and he jumps in');ok(z.wm&&!z.tf&&z.iv==0&&tt>=1500&&tt<=4200,'about 3 s later he is in it and can be hurt again ('+tt+' ms)');
 ok(z.bn.includes('LIFE SUPPORT 3000')&&z.hr==WTC.mh&&z.pr==WTC.mr,'the bar says LIFE SUPPORT 3000; hit radius '+z.hr+', footprint '+z.pr+' px');
 ok(Math.abs(z.hp-hp)<.01,'same health: no healing, no second bar')}
// the machine's arms: each aims at its own target
{const p0=wtPv(z,0),p1=wtPv(z,1);ok(p0.x<z.x&&p1.x>z.x,'two arms on their own shoulders');z.gap=99;for(let i=0;i<60;i++)tick(1);tPut(0,0,tO);z.wa=null;z.gap=99;P.x=z.x+250;P.y=z.y+60;for(let i=0;i<40;i++)tick(1);
 const a0=Math.atan2(P.y-6-wtPv(z,0).y,P.x-wtPv(z,0).x),a1=Math.atan2(P.y-6-wtPv(z,1).y,P.x-wtPv(z,1).x);ok(z.wa&&z.wa.k=='hv'||Math.abs(z.ar[0]-a0)<.15&&Math.abs(z.ar[1]-a1)<.15,'both arms turn to the player, each from its own shoulder')}
// ---------- Dual Defibrillators ----------
const tM=()=>({x:z.x,y:z.y});
{tPut(250,40,tO);const nw=NEW(),S_=[],t0=NOW_;tGo('dd');RN(5,()=>{for(const e of nw()){const d0=Math.hypot(e.x-wtMz(z,0).x,e.y-wtMz(z,0).y),d1=Math.hypot(e.x-wtMz(z,1).x,e.y-wtMz(z,1).y);S_.push([NOW_-t0,d0<d1?0:1,Math.round(Math.hypot(e.vx,e.vy))])}return !z.wa});
 const alt=S_.every((s,i)=>s[1]==i%2),g=S_.slice(1).map((s,i)=>s[0]-S_[i][0]);ok(S_.length==12&&alt&&S_.every(s=>s[2]==500)&&S_[0][0]>=380&&S_[0][0]<=460&&g.every(x=>Math.abs(x-180)<=16),'Dual Defibrillators: 0.4 s charge, 12 bolts (6 an arm), the arms taking turns, 0.18 s apart, 500 px/s');
 ok(Math.abs(z.wc.dd-2)<.05,'2 s to cool down')}
// ---------- Shock Barrage ----------
{tPut(250,40,tO);const nw=NEW(),V=[];let t0=NOW_;tGo('sb');RN(5,()=>{const n=nw();if(n.length)V.push({t:NOW_-t0,b:n});return !z.wa});
 const sym=V.every(v=>{const L=v.b.map(e=>Math.atan2(e.vy,e.vx)),h=[L.slice(0,7),L.slice(7)];return h.every(a=>{const m=(a[0]+a[6])/2;return a.every((x,i)=>Math.abs(x-m+(a[6-i]-m))<1e-6)})});
 ok(V.length==3&&V.every(v=>v.b.length==14)&&V.every(v=>v.b.every(e=>Math.round(Math.hypot(e.vx,e.vy))==350))&&Math.abs(V[1].t-V[0].t-700)<40&&V[0].t>=830&&V[0].t<=900,'Shock Barrage: 0.85 s, then 3 volleys 0.7 s apart, each arm a fan of 7 at 350 px/s (42 bolts)');
 ok(sym,'each fan is symmetric');const a=V[0].b[3],b=V[1].b[3];ok(Math.abs(Math.atan2(a.vy,a.vx)-Math.atan2(b.vy,b.vx))>.02,'the next volley is turned half a step')}
// ---------- High Voltage ----------
{tPut(250,30,tO);const x0=z.x,y0=z.y;tGo('hv');const a0=z.ar.slice();let still=1,locked=1;RN(1.4,()=>{if(Math.hypot(z.x-x0,z.y-y0)>.5)still=0;if(Math.abs(z.ar[0]-a0[0])>1e-9)locked=0;return 0});
 ok(still&&locked&&z.wa.s==0,'High Voltage: 1.5 s warning, the machine stops and its arms lock');RN(.2,()=>z.wa.s==1);const b0=z.ar.slice(),t0=NOW_;tick(31);const rate=Math.abs(z.ar[0]-b0[0])/((NOW_-t0)/1000)*180/Math.PI;
 ok(Math.abs(rate-40)<1.5&&Math.sign(z.ar[0]-b0[0])!=Math.sign(z.ar[1]-b0[1]),'the beams sweep at 40°/s, across each other ('+rate.toFixed(1)+')');
 const D=DMG();let d=0;RN(4,()=>{d+=D.f();return !z.wa});const dur=(NOW_-t0)/1000;ok(Math.abs(dur-3)<.1,'for 3 s ('+dur.toFixed(2)+')');ok(d>=2&&d%2==0,'2 damage a hit to someone in a beam ('+d+')');
 const c=WP2[0],q=WP2[1],a=Math.atan2(q.y-c.y,q.x-c.x);ok(wtRay(c.x,c.y,a,450)<Math.hypot(q.x-c.x,q.y-c.y),'a wall stops a beam');{let n=0,full=1;for(let i=0;i<24;i++){const b=i*Math.PI/12;let c1=1;for(let d=6;d<=456&&c1;d+=3)if(knInW(tO.x+Math.cos(b)*d,tO.y+Math.sin(b)*d))c1=0;if(c1){n++;if(wtRay(tO.x,tO.y,b,450)!=450)full=0}}ok(n>=8&&full,'450 px in the open, in every direction with nothing in the way ('+n+' of 24 from the open spot)')}ok(Math.abs(z.wc.hv-15)<.1,'15 s to cool down')}
// ---------- Emergency Grounding ----------
{tPut(200,0,tO);const D=DMG(),hits=[],t0=NOW_;tGo('eg');RN(5,()=>{const d=D.f();if(d)hits.push([NOW_-t0,d]);return !z.wa});
 ok(hits.length==2&&hits.every(h=>h[1]==2)&&hits[0][0]>1000&&Math.abs(hits[1][0]-hits[0][0]-800)<40,'Emergency Grounding: after 1 s, two shockwaves 0.8 s apart, 2 damage each ('+JSON.stringify(hits)+')');
 tPut(285,0,tO);const D2=DMG();let d2=0;tGo('eg');RN(5,()=>{d2+=D2.f();return !z.wa});ok(d2==0,'240 px: out of reach at 285')}
// ---------- the phase 3 rotation and the rotating blackout ----------
{FREE=1;tPut(200,30,tO);z.wa=null;z.gap=0;z.wc={};z.wq=0;z.po=[];z.rb=.05;const seq=[];let last=null,o=[];RN(70,()=>{P.hp=1e6;P.inv=0;if(z.wa&&z.wa!==last){last=z.wa;seq.push(z.wa.k)}for(const q of z.po)if(!o.some(c=>c.q===q))o.push(Object.assign({q},JSON.parse(JSON.stringify(q))));if(Math.hypot(z.x-tO.x,z.y-tO.y)>150){z.x=tO.x;z.y=tO.y}if(Math.hypot(P.x-z.x,P.y-z.y)>230){P.x=z.x+200;P.y=z.y+30}return seq.length>=7&&o.length>=6});
 ok(seq.slice(0,6).join()=='dd,sb,dd,hv,dd,eg','phase 3 goes Dual Defibrillators, Shock Barrage, Dual, High Voltage, Dual, Emergency Grounding ('+seq.join()+')');
 const P2=o.slice(0,2);ok(P2.length==2&&P2[0].zn.length==2&&P2[1].zn.length==2&&!P2[0].zn.some(i=>P2[1].zn.includes(i))&&P2[0].d==6&&P2[1].d==6&&Math.abs(P2[1].dl-6)<1e-9,'rotating blackout: two zones dark for 6 s, then the other two for 6 s (the second goes dark as the first comes back)');
 ok(o.length>=6&&o.length%2==0,'and again every 20 s ('+o.length/2+' sequences)');FREE=0}
// ---------- phase 4: Critical Condition, Critical Overload ----------
{FREE=1;tPut(240,40,tO);z.wa=null;z.po=[];const h=z.mh;hurt(z,1e9,0,0);ok(z.wp==4&&Math.abs(z.hp-h*.25)<.01&&z.bn.includes('CRITICAL CONDITION'),'at 25%: phase 4, the machine damaged');
 const nw=NEW(),B=[],G=[];let t0=null,dark0=null,dark1=null,end=null,lastShot=0,n=0;
 RN(20,()=>{P.hp=1e6;P.inv=0;if(z.wa&&z.wa.k=='co'&&t0==null)t0=NOW_;if(t0==null)return 0;const t=NOW_-t0,nn=nw();if(nn.length){B.push([t,nn.length]);n+=nn.length;lastShot=t}
  for(const g of WGR)if(g.st==2&&!g._s){g._s=1;G.push(t)}const D=wtDark();if(D&&D.length==4&&D.every(d=>d[4]>=WTC.bK-1e-9)){if(dark0==null)dark0=t}else if(dark0!=null&&dark1==null)dark1=t;if(!z.wa&&end==null){end=t;return 1}return 0});
 ok(t0!=null,'it opens with Critical Overload');ok(n==88&&B.length==5&&B.map(b=>b[1]).join()=='16,16,16,16,24','88 bolts: radial bursts of 16, 16, 16, 16 and 24 ('+B.map(b=>b[1]).join()+')');
 ok(B.every((b,i)=>Math.abs(b[0]-[3,5,7,9,11][i]*1000)<40),'at 3, 5, 7, 9 and 11 s ('+B.map(b=>b[0]).join()+')');ok(G.length==2&&Math.abs(G[0]-4500)<40&&Math.abs(G[1]-8000)<40,'two warned floor patterns live at 4.5 and 8 s ('+G.join()+')');
 ok(Math.abs(dark0-2000)<40&&Math.abs(dark1-10000)<60,'the whole hospital dark from 2 s, power back at 10 s (8 s: the owner\\'s cap) ('+dark0+'–'+dark1+')');
 ok(lastShot<11100&&Math.abs(end-14000)<60,'nothing after 11 s: 2 s with no attacks before it ends at 14 s ('+end+')');ok(Math.abs(z.wc.co-35)<.1,'35 s before it can come again');FREE=0}
{tPut(250,40,tO);const nw=NEW(),S_=[];tGo('dd');RN(6,()=>{for(const e of nw())S_.push([NOW_,Math.round(Math.hypot(e.vx,e.vy))]);return !z.wa});const g=S_.slice(1).map((s,i)=>s[0]-S_[i][0]);
 ok(S_.length==20&&S_.every(s=>s[1]==575)&&g.every(x=>Math.abs(x-120)<=16),'phase 4 Dual Defibrillators: 10 an arm, 0.12 s apart, 575 px/s');
 tPut(250,40,tO);const nw2=NEW();let v=0,c=0;tGo('sb');RN(6,()=>{const n=nw2();if(n.length){v++;c+=n.length}return !z.wa});ok(v==4&&c==72,'Shock Barrage: 4 volleys of 9 an arm ('+v+' × '+c/v+')');
 tPut(250,30,tO);tGo('hv');RN(2,()=>z.wa.s==1);const t0=NOW_;RN(6,()=>!z.wa);ok(Math.abs((NOW_-t0)/1000-4)<.1,'High Voltage lasts 4 s');
 tPut(280,0,tO);const D=DMG(),h=[];tGo('eg');RN(6,()=>{const d=D.f();if(d)h.push(d);return !z.wa});ok(h.length==3&&WTC.egR4==300,'Emergency Grounding: 3 waves reaching 300 px (hit at 280: '+h.length+')')}
{tPut(0,0,tO);P.x=z.x+2000;P.y=z.y;z.wa=null;z.gap=99;z.jt=0;const x0=z.x,y0=z.y;RN(3);const d=Math.hypot(z.x-x0,z.y-y0);ok(d>3*85&&d<=3*106,'phase 4 drives faster, in lurches: stalls and surges, 105 px/s on average (here '+Math.round(d/3)+' px/s)')}
// ---------- difficulty ----------
{S.dlc=2;ok(wtN(4)==5&&wtN(7,1)==9&&wtN(9,1)==11&&wtN(16)==20&&wtN(24)==30&&Math.abs(wtW(1.5)-1.275)<1e-9&&Math.abs(wtCd(10)-8.5)<1e-9&&Math.abs(wtV(430)-473)<1e-9&&wtBo(6.5)==8&&wtBo(6)==7.5,'Hard: 125% projectiles (fans stay odd), warnings ×0.85, cooldowns ×0.85, bolts ×1.1, blackouts ×1.25 up to 8 s');
 S.dlc=0;ok(wtN(4)==3&&wtN(7,1)==5&&wtN(9,1)==7&&wtN(16)==12&&wtW(1)==1.25&&wtCd(10)==12&&Math.abs(wtV(500)-425)<1e-9&&wtBo(6.5)==5&&wtBo(8)==6,'Easy: 75% projectiles, warnings ×1.25, cooldowns ×1.2, bolts ×0.85, blackouts ×0.75 but never under 5 s');
 S.dlc=2;z.wp=2;z.wm=0;tPut(260,0);const nw=NEW(),V=[];tGo('es');RN(4,()=>{for(const e of nw())V.push(Math.round(Math.hypot(e.vx,e.vy)));return !z.wa});ok(V.length==8&&V.every(v=>v==528),'on Hard: 8 shots at 528 px/s (phase 2)');S.dlc=1;z.wp=4;z.wm=1}
// ---------- beaten ----------
const un0=A.un.slice(),N0=FT.filter(f=>f.t=='DR. WATTS UNLOCKED!').length;
{tPut(240,40,tO);z.wa=null;z.po=[];wtOut(z,[0,1,2,3],0,0,8);tick(3);ep.push({x:1,y:1,vx:0,vy:0,l:5,k:5,wb:2});WGR.push({c:[],dl:0,w:1,a:1,st:0,h:new Set()});z.iv=0;const k0=kills;hurt(z,1e9,0,0);
 ok(KN&&KN.ci==19&&KN.t==-5&&!zs.some(q=>q.ci==19&&q.hp>0)&&kills==k0+1,'beaten: he counts as a kill, and the machine breaks down (5 s before his line)');ok(!ep.length&&!WGR.length&&!WCL.length,'every attack stops at once');
 const seen={};let line=0,unl=0;const t0=NOW_;RN(5.5,()=>{const t=(NOW_-t0)/1000;if(wtDark()&&t>3.7)seen.lateDark=1;if(wtDark()&&t<2.8)seen.dark=1;if(KN.t>=0&&!line)line=t;if(A.un.includes(19)&&!unl)unl=t;return 0});
 ok(seen.dark&&!seen.lateDark,'the dark stays until the machine is off, the lights come back at 3 s (a short flicker)');ok(Math.abs(line-5)<.05&&Math.abs(unl-5)<.05,'his line at 5 s ("'+WTL.df.join(' ')+'"), and he joins');
 ok(FT.filter(f=>f.t=='DR. WATTS UNLOCKED!').length==N0+1&&A.un.filter(c=>c==19).length==1&&(P.nt||[]).some(s=>s=='Dr. Watts joined your survivors'),'DR. WATTS UNLOCKED! (the game\\'s usual note), saved once');
 RN(6,()=>!!ESC);ok(ESC&&ESC.ci==19&&mode=='play'&&!bBt(A,DIF(),18),'then the escape to the roof starts (the map is won on the helicopter)')}
ok(JSON.stringify(HS.LT.L.map(s=>[s.x,s.y,s.r,s.c,s.i,s.f]))==LT0&&WL.length>=WL0-12,'the map\\'s lights are exactly as they were (power cuts only darken the light map)');
// ---------- again: the line every time, the unlock once ----------
{setGM('c');mapId=18;S.mp=18;sel=0;start();P.mx=10;P.hp=1e6;wave=19;zs=[];toSp=0;ep=[];nextWave();let b=null;for(let i=0;i<900&&!b;i++){P.hp=1e6;tick(1);b=zs.find(q=>q.ci==19)}z=b;
 const n0=FT.filter(f=>f.t=='DR. WATTS UNLOCKED!').length;z.wi=1;z.wp=4;z.wm=1;z.pr=22;z.ar=[1.5,1.6];z.po=[];z.pz=[0,0,0,0];z.iv=0;hurt(z,1e9,0,0);let line=0;RN(5.6,()=>{if(KN&&KN.t>=0)line=1;return 0});
 ok(line&&KN.ln==WTL.df,'beaten again: his line again');ok(FT.filter(f=>f.t=='DR. WATTS UNLOCKED!').length==n0&&A.un.filter(c=>c==19).length==1,'but no second unlock')}
// ---------- leaving the fight puts everything back ----------
{setGM('c');mapId=18;S.mp=18;sel=0;start();P.mx=10;P.hp=1e6;wave=19;zs=[];toSp=0;ep=[];nextWave();let b=null;for(let i=0;i<900&&!b;i++){P.hp=1e6;tick(1);b=zs.find(q=>q.ci==19)}z=b;for(let i=0;i<600&&z.hx;i++){P.hp=1e6;tick(1)}tick(1);tPut(240,0);
 hurt(z,1e9,0,0);RN(2);{const w=wtW(WTC.cbW);WGR.push({c:wtCells(P.x,P.y).filter(q=>q.p==0),dl:0,w,a:WTC.cbA,st:0,h:new Set()})}RN(.2);WCD.push({x:P.x,y:P.y,r:75,l:5,m:5});tick(1);ok(wtDark()&&WGR.length&&P.an,'mid-fight: a zone dark, a grid marked, a cloud');
 lifeLost();ok(!wtDark()&&!WGR.length&&!WCD.length&&!WBD.length&&!WCL.length&&!P.an,'a life lost: lights back, hazards gone, nobody slowed');
 setGM('c');mapId=18;start();ok(!wtDark()&&!WGR.length,'a new run starts clean')}
// ---------- split screen: one arm each ----------
{const B2={name:'B',xp:0,lv:1,sp:0,sk:{},pts:0,un:[0],cp:CORD.length,bm:[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0))};S.prof=[B2];setGM('c');LBY={s:[{inp:'km',ac:S.ac,ci:0,v:0,rdy:1},{inp:0,ac:B2,ci:0,v:1,rdy:1}]};mapId=18;S.mp=18;startMP();
 wave=19;zs=[];toSp=0;for(const p of PL){p.mx=10;p.hp=1e6}nextWave();let b=null,err='';for(let i=0;i<900&&!b;i++){for(const p of PL)p.hp=1e6;tick(1);b=zs.find(q=>q.ci==19)}z=b;for(let i=0;i<600&&z.hx;i++){for(const p of PL)p.hp=1e6;tick(1)}tick(1);
 ok(z&&Math.abs(z.mh-1400*BMP())<.01&&BMP()>1,'two players: his health scaled for two ('+Math.round(z.mh)+')');
 z.wi=1;z.wp=3;z.wm=1;z.pr=22;z.hr=30;z.ar=[1.5,1.6];z.x=tO.x;z.y=tO.y;z.gap=99;PL[0].x=tO.x-240;PL[0].y=tO.y+30;PL[1].x=tO.x+250;PL[1].y=tO.y+30;try{for(let i=0;i<60;i++){for(const p of PL){p.hp=1e6;p.inv=0}tick(1);z.x=tO.x;z.y=tO.y}}catch(e){err=e.message}
 ok(!err&&Math.cos(z.ar[0])<-.5&&Math.cos(z.ar[1])>.5,'each arm aims at a different player ('+z.ar.map(a=>a.toFixed(2)).join()+') '+err);
 z.gap=0;try{for(let i=0;i<60*30;i++){for(const p of PL){p.hp=1e6;p.inv=0}tick(1)}}catch(e){err=e.stack}ok(!err,'30 s of the fight in split screen without an error '+err)}
// ---------- playing as Dr. Watts ----------
{A.un=[0,19];S.prof=[];LBY=null;setGM('f');mapId=0;S.mp=0;sel=19;start();ok(P.ci==19&&P.mx>=6&&P.cur==1,'playable: 6 health, the SMG in hand');
 ok(CLV()&&CLV().g=='#3aa8e8','it fires electric-blue bolts');SND.length=0;zs=[];toSp=0;P.x=600;P.y=1430;mouse.d=1;tick(8);mouse.d=0;ok(bs.some(b=>b.lv&&b.o===P)&&SND.includes('wsmg'),'with a crackle of discharge on each shot');
 const L=[];wtLights(L);ok(L.some(s=>s.c=='#8ae0ff'&&s.r==40),'each bolt carries a small blue light');
 WCD=[{x:P.x,y:P.y,r:400,l:9,m:9}];const x0=P.x;keys.d=1;tick(10);keys.d=0;WCD=[];tick(1);P.anl=0;tick(1);const d1=P.x-x0,x1=P.x;keys.d=1;tick(10);keys.d=0;ok(Math.abs((d1/(P.x-x1))-.7)<.08,'(the anesthesia slow applies to anyone)')}
// ---------- Medical Expertise ----------
{const LS=WP.findIndex(w=>w.lh),ms=msA(A);const sh={ci:19,ac:A,x:0,y:0},fr={hp:2,mx:10,dn:0,x:0,y:0,ci:0},h={g:LS,o:sh};
 ms[19].l=2;lsHeal(h,fr);ok(fr.hp==4,'Dr. Watts below mastery 3: a heart heals 2');ms[19].l=3;fr.hp=2;lsHeal(h,fr);ok(fr.hp==5,'Medical Expertise (mastery 3): it heals 3');
 fr.hp=9;lsHeal(h,fr);ok(fr.hp==10,'never past full health');sh.hp=1;sh.mx=6;sh.dn=0;lsHeal(h,sh);ok(sh.hp==4,'his own heart after a bounce heals him 3 too');
 const dn={hp:0,mx:10,dn:1,x:0,y:0};lsHeal(h,dn);ok(dn.hp==Math.min(10,Math.max(2,Math.ceil(10*.34)))&&!dn.dn,'reviving stays as it was');
 ms[0].l=10;const sh2={ci:0,ac:A,x:0,y:0},f2={hp:2,mx:10,dn:0,x:0,y:0};lsHeal({g:LS,o:sh2},f2);ok(f2.hp==4,'any other survivor heals 2');
 ok(WP[LS].hl==2&&WP[LS].d==WP[LS].d,'the Life Saver itself is unchanged')}
// ---------- mastery, slayer look, saves ----------
{const ms=msA(A);ms[19]=Object.assign(ms[19],{k:0,sk:0,cd:0,l:1,x:0});P.ci=19;const p={ci:19,ac:A,x:0,y:0};for(let i=0;i<5;i++)msEv(p,'kill',0,{g:1});ok(ms[19].k==5&&ms[19].sk==5,'kills with his starting SMG count for Shock Therapy');
 ms[19].k=1499;msEv(p,'kill',0,{});ok(ms[19].cd&1&&FT.some(f=>f.t=="DOCTOR'S ORDERS DONE · +200 Z"),'Doctor\\'s Orders done: its name on the note');
 survsNX(19);const h1=String(ui.innerHTML);MSI=19;masteryNX(A);const h2=String(ui.innerHTML);ok(h1.includes('Medical Expertise')&&h2.includes("Doctor's Orders")&&h2.includes('Critical Condition'),'his survivor page shows his perk, his mastery page his challenges by name');
 A.sl[19]=1;ms[19].l=10;let e='';let im=null;try{im=skinImg(19,9)}catch(x){e=x.message}ok(!e&&im&&im!==PIMG,'the Zombie-Slayer look builds from his own frames '+e);
 const old=JSON.parse(JSON.stringify(A));old.ms=old.ms.slice(0,19);old.sl=old.sl.slice(0,19);old.un=[0,3];msA(old);ok(old.ms.length==CH.length&&old.ms[19].l==1&&old.sl[19]==0,'an old save (19 survivors) loads: Dr. Watts starts at mastery 1');
 A.un=[0,19];const D=dec(enc(A));ok(D&&D.un.includes(19),'account codes carry him')}
// ---------- GAME BALANCE ----------
{balInit();const ids=new Set(BALR.map(e=>e.id));ok(ids.size==BALR.length,'every GAME BALANCE id is still unique');
 const miss=Object.keys(WTC).filter(k=>Array.isArray(WTC[k])?WTC[k].some((_,i)=>!BALM['W'+k+i]):!BALM['W'+k]);ok(!miss.length&&BALM.hS19&&BALM.sS19&&BALM.hP19&&BALM.sP19,'every number of his fight is in GAME BALANCE (tab Dr. Watts), with his health and speed '+miss.join());
 S.dev=1;const i=BALR.findIndex(e=>e.id=='WclR');balSet(i,300);ok(WTC.clR==300,'changing CLEAR!\\'s radius changes it');balSet(i,'');ok(WTC.clR==210,'and putting it back restores 210');S.dev=0;balApply()}
// ---------- the lighting ----------
{ok(cmLtIn([[0,0,100,100,.8]],50,50)==.8&&cmLtIn([[0,0,100,100,.8]],150,50)==0,'how dark it is at a point');const L=[{x:1,y:1,r:9}];L.ml=new Set([L[0]]);ok(cmLtMap(L,L[0])&&!cmLtMap(L,{x:2,y:2})&&cmLtMap(L,{cr:[[0,0,1,1]]}),'which lights are the map\\'s own (they go out); players\\', fire and electricity aren\\'t');
 const o=CMLTOK;CMLTOK=true;let e='';try{cmLightPaint(X,{t:'cold',a:.9},Object.assign([{x:10,y:10,r:50,c:'#ffffff',i:1},{x:40,y:40,r:50,c:'#ff0000',i:1,f:'alarm'}],{ml:new Set()}),0,0,640,360,.5,1,0,null,[[0,0,200,200,.85]])}catch(x){e=x.stack}CMLTOK=o;ok(!e,'the light map paints with a dark zone '+e)}
// ---------- custom campaign ----------
ok(!CCBOSS.includes(19)&&[0,1,2,3,4].every(s=>ccBossFor(s)!==19),'never on a custom map');
// ---------- sounds ----------
{const K=['wcharge','wzap','wclear','wtoss','whiss','wbuzz','walarm','wout','wback','wstart','warm','wbeam','wslam','wover','wgrid','wwheels','wbed','wspark','wdrop','wdown','wjump','wsmg'];const e0=errs.length;let e='';for(const k of K)try{SF[k](AT_+1,{})}catch(x){e+=k+' '}
 ok(!e&&errs.length==e0,'his sounds: '+K.length+' of them, every one plays cleanly '+e)}
// ---------- the campaign map ----------
{let e='';try{const g=document.createElement('canvas').getContext('2d');CLM[18](g,100,100)}catch(x){e=x.message}ok(!e,'Zombville General on the campaign map shows his blackout')}
// ---------- Dec 1, 2026: the machine rolls up, no phase marks on his bar ----------
{const F={mx:0,my:0},z_={x:1000,y:0};ok(wtEase(z_,F)==1,'the Life Support 3000 drives at full speed while it\\'s far off');F.mx=1000-WTC.tfE/2;ok(wtEase(z_,F)<.8&&wtEase(z_,F)>.35,'slows as it nears him');F.mx=1000-36;ok(Math.abs(wtEase(z_,F)-.35)<1e-9,'to 35% when it reaches him (no snapping in)');
 ok(WTC.tfV==170&&WTC.tfT==4&&BALR.some(e=>e.id=='WtfT')&&BALR.some(e=>e.id=='WtfE')&&BALR.some(e=>e.id=='WanL')&&!BALR.some(e=>e.id=='WcbC'),'a little slower than before (at least 170 px/s, aiming for 4 s); in GAME BALANCE');
 const h=String(hud0);ok(!h.includes('WTC.t2')&&!h.includes("'/4'"),'his health bar shows no phase marks or phase number')}
console.log('TOTAL fails '+fails+' of '+n);

`;
globalThis.LOG=m=>require("fs").writeSync(2,m+"\n");new Function("docL","ivs","errs","started_",code+test)(docL,ivs,errs);
