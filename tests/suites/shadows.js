// Shadows (render/shadows.js): every character and enemy casts its own sprite's shadow on the ground, by the map's time of day;
// straight down under a roof or on a lamps-only map; who gets one (zombies on the screen, bosses, survivor bosses, players; not
// ghosts, zombies climbing out, players down or dead); drawing them changes nothing; drawn under everybody.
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
const A=S.ac;A.name='T';A.tut=1;S.df=0;
// the sheets as if loaded (the stub images have no size)
for(const im of[SPR,PIMG]){im.width=im.naturalWidth=1024;im.height=im.naturalHeight=2048;im.complete=true}
// ---------- the light ----------
ok(CMLT.every(p=>CST[p.id]&&CST[p.id].L>0&&CST[p.id].a>0&&CST[p.id].a<.6),'every time of day has a shadow length and darkness ('+CMLT.map(p=>p.id).join(', ')+')');
ok(CST.sunset.L>CST.day.L&&CST.sunrise.L>CST.day.L&&CST.night.a<CST.day.a,'long and low at sunrise and sunset, short at midday, fainter by moonlight');
ok(CST.dark.dn&&CST.cold.dn&&CST.dark.L<.5,'lit only by lamps (no sun or moon): a short one straight down');
ok(CSU[0]>0&&CSU[1]>0&&Math.abs(Math.hypot(...CSU)-1)<.01,'the light comes from the upper left, the shadows fall down and to the right, like the trees\\' on Dave\\'s House');
const tRun=(m,gm)=>{A.un=[0];A.cp=CORD.length;setGM(gm||'f');mapId=m;S.mp=0;sel=0;start();mode='play';P.mx=10;P.hp=1e6;zs=[];toSp=0;ep=[]};
tRun(0);ok(csNow()===CST.sunset,'Dave\\'s House: sunset shadows');
{const V=HS.PV,r=V.R.find(q=>q.F.in(680,1000));ok(r&&csAt(CST.sunset,680,1000)===CST.dark&&csAt(CST.sunset,600,1430)===CST.sunset,'under a roof (in Dave\\'s living room) straight down; out on the lawn, the sunset\\'s')}
{const o={},t0=NOW_;csAt(CST.sunset,600,1430,o);NOW_+=100;const a=csAt(CST.sunset,680,1000,o);NOW_+=100;const b=csAt(CST.sunset,680,1000,o);NOW_+=150;const c=csAt(CST.sunset,680,1000,o);NOW_=t0;
 ok(a.u&&b.u&&a.L<CST.sunset.L&&a.L>b.L&&b.L>CST.dark.L&&a.u[1]<b.u[1]&&c===CST.dark,'walking in under a roof, the shadow swings round and shortens over '+CSF+' s instead of jumping (the owner, Dec 2)');
 const o2={};csAt(CST.sunset,680,1000,o2);ok(o2._csk==1,'... someone who appears indoors has the indoor shadow at once')}
tRun(17);ok(HS.LT&&csNow().dn,'the Stadium (lights only): straight down');
tRun(12);ok(!HS.LT||!HS.LT.t?csNow()===CST.day:csNow()===CST[HS.LT.t],'a map with no lighting counts as day');
// ---------- who gets one ----------
tRun(0);P.x=600;P.y=1430;cam.x=P.x-W/2;cam.y=P.y-H/2;
const tCnt={Z:0,P:0,Sv:0,B:0},tO={csZ,csP,csSv,csBlob};csZ=function(){tCnt.Z++;return tO.csZ.apply(this,arguments)};csP=function(){tCnt.P++;return tO.csP.apply(this,arguments)};csSv=function(){tCnt.Sv++;return tO.csSv.apply(this,arguments)};csBlob=function(){tCnt.B++;return tO.csBlob.apply(this,arguments)};
const tMk=(t,dx,dy)=>{const z=spawnZ(t);z.x=P.x+dx;z.y=P.y+dy;z.ri=0;return z};
for(const[t,dx]of[[0,80],[1,-80],[3,120],[9,-120],[11,40]])tMk(t,dx,40);
const tFar=tMk(0,3000,0);tFar.x=50;tFar.y=50;
const tRise=tMk(0,0,90);tRise.ri=1;tRise._rd=0;
let e='';try{csDraw()}catch(x){e=x.stack}
ok(!e&&tCnt.Z==5&&tCnt.P==1,'every zombie on the screen and the player cast one ('+tCnt.Z+' zombies, '+tCnt.P+' player) '+e);
ok(tCnt.Z==5,'but not one off the screen, nor one still climbing out of the ground');
{const g=ZT.findIndex(t=>t.gh);if(g>=0){tMk(g,30,-60);tCnt.Z=0;tCnt.B=0;csDraw();ok(tCnt.Z==5&&tCnt.B==0,'a ghost has none')}}
{const b=ZT.findIndex((t,i)=>t.boss&&!t.sv&&ZS[i]);tMk(b,-150,-50);tCnt.Z=0;csDraw();ok(tCnt.Z==6,'a boss casts one from his sprite ('+ZT[b].n+')')}
{zs=[];tCnt.B=0;const z=tMk(0,60,0);const oz=ZS[0];ZS[0]=null;try{csDraw()}finally{ZS[0]=oz}ok(tCnt.B==1,'anything drawn without a sprite gets a plain oval')}
// players: a downed or dead one has none, a blinking one only when he's drawn
{zs=[];tCnt.P=0;P.dn=1;csDraw();const a=tCnt.P;P.dn=0;P.dead=1;csDraw();const b_=tCnt.P;P.dead=0;P.inv=1;csDraw();const c=tCnt.P;P.inv=0;
 ok(a==0&&b_==0,'none for a player who\\'s down or dead');ok(c<=1,'a blinking player\\'s shadow blinks with him')}
// a survivor boss (the campaign's wave 20): from his body; one on a mount or in a vehicle gets an oval
{tRun(3,'c');wave=19;nextWave();const b=zs.find(q=>ZT[q.t].sv);b.hx=null;b.x=P.x+100;b.y=P.y;cam.x=P.x-W/2;cam.y=P.y-H/2;tCnt.Sv=0;tCnt.B=0;let e2='';try{csDraw()}catch(x){e2=x.stack}
 ok(b&&tCnt.Sv==1&&tCnt.B==0&&!e2,'a survivor boss casts one from his body ('+(b&&CH[b.ci]&&CH[b.ci].n)+') '+e2);
 for(const ci of[6,8,11,12,14,19]){b.ci=ci;b.ph=1;b.tk=null;tCnt.B=0;try{csDraw()}catch(x){e2=x.stack}ok(tCnt.B==1&&!e2,'survivor '+ci+' on his mount / in his machine: an oval '+e2)}}
csZ=tO.csZ;csP=tO.csP;csSv=tO.csSv;csBlob=tO.csBlob;
// ---------- it changes nothing ----------
{tRun(0);P.x=600;P.y=1430;cam.x=P.x-W/2;cam.y=P.y-H/2;for(const[t,dx]of[[0,80],[1,-80],[3,120],[4,-40],[6,160]])tMk(t,dx,40);tick(3);
 const snap=()=>JSON.stringify([zs.map(z=>[z.x,z.y,z.hp,z.t,z.cd,z.at]),P.x,P.y,P.a,P.hp,P.cur,pt.length,ep.length,bs.length,SND.length,PL.length]);const s0=snap(),P0=P;csDraw();csDraw();
 ok(snap()===s0&&P===P0,'drawing the shadows changes nothing in the game (positions, health, timers, particles, bullets, sounds)')}
// ---------- the black copies, the draw order ----------
{const a=csSil(SPR),b=csSil(SPR),c=csSil(PIMG);ok(a&&a===b&&c&&c!==a,'each sheet is blacked out once and kept')}
{const s=String(drawW.base||drawW),i=s.indexOf('csDraw()');ok(i>0&&i<s.indexOf('zDr(z)')&&i<s.indexOf('drawPlayers()')&&i<s.lastIndexOf('pvDraw()'),'drawn under everybody: before the zombies and players, before the walls of a 2.5D map')}
ok(String(zsp.base||zsp).includes('zFr(z,T)')&&String(svBody.base||svBody).includes('o.img||PIMG'),'the shadows read the same frames the sprites draw (zFr, pfr, svBody)');
// a frame runs with them in, on every kind of map
{let e3='';for(const m of[0,2,12,17]){try{tRun(m);for(let i=0;i<6;i++){const z=spawnZ(i);if(z){z.x=P.x+40*i-100;z.y=P.y+30;z.ri=0}}tick(5)}catch(x){e3+=m+': '+x.message+' '}}ok(!e3&&errs.length==0,'Dave\\'s House, the Graveyard, City Park, the Stadium: frames run '+e3+errs.slice(0,2).join(' '))}
console.log('TOTAL fails '+fails+' of '+n);

`;
globalThis.LOG=m=>require("fs").writeSync(2,m+"\n");new Function("docL","ivs","errs","started_",code+test)(docL,ivs,errs);
