const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy({},{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(120)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):()=>{},set:()=>true});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',getContext:()=>ctx,addEventListener(){},remove(){},width:0,height:0});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)}};
global.innerWidth=+process.argv[3]||390;global.innerHeight=+process.argv[4]||800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
// mock web audio
global.started=0;let nodes=0,errs=[];const P_=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nonfinite set '+v+' '+t)},linearRampToValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nf lin')},exponentialRampToValueAtTime(v,t){if(!(v>0)||!isFinite(t))errs.push('bad exp '+v)},setTargetAtTime(){}});
const node=()=>{nodes++;return{connect(){},disconnect(){},start(){global.started++},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false}};
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=(f)=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+ms/1000,f])};
const out=code+`;S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
const ok=(c,m)=>{LOG((c?"PASS ":"FAIL ")+m);if(!c)errs.push(m)};S.ac.name="T";
const hx_=()=>ui.innerHTML;
// main menu: the Play tab
menu();ok(UIS=='hub'&&hx_().includes('hubbar')&&['PLAY','LOADOUT','SURVIVORS','PROGRESS','WORKSHOP'].every(t=>hx_().includes('>'+t)),'main menu is the tab bar with five tabs');
ok(hx_().includes('CAMPAIGN')&&hx_().includes('FREE PLAY')&&hx_().includes('hubCampGo()'),'Play tab: campaign card plays the next map straight away');
ok(hx_().includes('class="hcg go"'),'the highlighted card has the green bar (first focus for controllers)');
// other tabs show their screen under the bar
hubTab('loadout');ok(HUBX=='loadout'&&hx_().includes('hubbar')&&hx_().includes('ARMORY')&&hx_().includes('CAMOS')&&!hx_().includes('hubf'),'Loadout tab: guns, levels and camos under the tab bar');
hubTab('prog');ok(hx_().includes('hubsub')&&hx_().includes('CHALLENGES')&&hx_().includes('LEADERBOARDS'),'Progress tab has its sub-tabs');
ok(nxKey('e')&&HUBX=='ws','E moves to the next tab');ok(nxKey('q')&&HUBX=='prog','Q moves back');
ok(nxKey('escape')&&UIS=='hub'&&HUBX==null,'Esc on a tab goes back to Play');
hubTab('surv');setGM('f');play();ok(HUBX==null&&!hx_().includes('hubf'),'a new-style screen never gets the old-screen frame');
// one-screen free play setup
setGM('f');mapId=0;sel=0;SV=0;play();ok(UIS=='map'&&hx_().includes('NEW GAME')&&hx_().includes('sustrip')&&hx_().includes('susv')&&hx_().includes('CHANGE')&&hx_().includes('ndif')&&hx_().includes('START WAVE'),'free play setup: map, survivor, difficulty and start wave on one screen');
ok(hx_().includes('MAIN MENU')&&hx_().includes('BACK'),'setup has Back and Main Menu');
const O=ORD();NOW_+=500;mapStep(1);ok(mapId===O[1]&&UIS=='map','arrow steps to the next map and stays on setup');
const lk=O.find(k=>!mapOK(k));if(lk!=null){mapId=lk;play();ok(hx_().includes('MAP LOCKED'),'locked map: START says so');mapGo();ok(mode=='menu','locked map cannot start')}
mapId=0;suSurv(1);ok(SV==0&&sel==0&&!hx_().includes('ROBOT'),'a locked survivor cannot be picked on the setup screen');survs();viewS(1);ok(UIS=='surv'&&SV==1&&sel==0&&hx_().includes('NOT RECRUITED YET')&&!hx_().includes('ROBOT'),'looking at a locked survivor in the picker keeps your survivor and shows nothing about them');ok(!/rsPick\\(1\\);start/.test(hx_()),'locked survivor cannot start');play();
suSurv(0);S.best=5;S.sw=1;suSW(1);suSW(1);ok(S.sw==3,'start wave stepper');for(let i=0;i<9;i++)suSW(1);ok(S.sw==5,'start wave stops at your best');S.sw=1;
ok(nxKey('escape')&&UIS=='surv'&&GMD=='f','Esc on the Free Play map screen goes back to the survivor menu');menu();
setGM('f');mapId=0;sel=0;SV=0;play();mapGo();ok((mode=='play'&&!BRK)||(mode=='shop'||!!BRK)||mode=='tut','START starts the game');
// campaign world map
menu();hubCamp();ok(UIS=='cmap'&&GMD=='c'&&hx_().includes('cwZ')&&hx_().includes('class="cwp')&&hx_().includes('Dave&#39;s House'),'Campaign card opens the world map zoomed into the current section');
ok((hx_().match(/class="cwl/g)||[]).length==5,'all five sections stay on the map while zoomed');
ok(hx_().includes('PLAY DAVE&#39;S HOUSE')&&hx_().includes("cGo('w')"),'zoomed panel: play the picked map, back out to the whole world');
cGo('w');ok(hx_().includes('cwW')&&hx_().includes('ZOOM IN')&&!hx_().includes('class="cwp'),'whole-world view: sections only, ZOOM IN');
const w0=CWV.ws;cwNext(1);ok(CWV.ws!==w0&&CWV.v==='w','E/RB picks the next section on the whole world');
cwSec(4);ok(CWV.v==='w'&&hx_().includes('LOCKED'),'a locked section cannot be zoomed into');
cGo(0);ok(nxKey('escape')&&CWV.v==='w','Esc zooms back out');ok(nxKey('escape')&&UIS=='hub','Esc again goes to the main menu');
menu();sel=0;S.ac.csel=0;hubCampGo();ok(GMD=='c'&&mode=='menu'&&UIS=='surv'&&ui.innerHTML.includes('WHO DO YOU WANT TO PLAY AS'),'the first campaign run asks who to play as');ok(/rsPick\\(0\\);start/.test(ui.innerHTML),'its START starts the run');rsPick(0);ok(S.ac.csel==1,'picking a survivor remembers the choice');menu();hubCampGo();ok(GMD=='c'&&mapId==campFront()&&mode!='menu','after that, PLAY on the campaign card starts the next map');
// split screen picks the campaign map from the same world map
CMLB=1;cGo(0);ok(hx_().includes('SPLIT-SCREEN LOBBY')&&hx_().includes('CHOOSE'),'lobby map pick uses the world map');CMLB=0;
// ---------- stage 2: store, leaving a run, pause, end screens, lobby ----------
const has=t=>hx_().includes(t);
setGM('f');mapId=0;sel=0;S.dlf=1;start();wave=3;zs=[];toSp=0;P.cash=1000;shop();ok((mode=='shop'||!!BRK)&&has('SUPPLY STOP')&&has('START WAVE 4')&&has('data-gn=')&&!has('data-gun='),'store: tabs, list and arm-free gun pictures');
ok(shKey('e')&&SHX.t=='gear'&&has('Armor'),'E opens the next store tab');ok(shKey('q')&&SHX.t=='guns','Q goes back');
SHX.g=1;shop();ok(has('BUY · <span class=scr>100')&&has('Goes into slot 2 of 4'),'picked gun: price and the slot it goes into');shKey('enter');ok(P.own.includes(1)&&P.cash==900,'Enter buys the picked gun');
shKey('arrowdown');ok(SHX.g===2,'arrow down picks the next gun in the list');
SHX.t='hp';shop();ok(has('HEAL +1')&&has('Max HP'),'health tab');SHX.t='guns';shop();
ok(has('+1 ♥')&&has('heal()'),'quick heal in the store header');
runExit();ok(RXC==1&&has('Leave the run?')&&has("rxGo('m')")&&has("rxGo('e')"),'leaving from the store asks first');ok(rxKey('escape')&&RXC==0&&!has('Leave the run?'),'Esc closes the question');
runExit();rxGo('m');const cp=cpOK();ok(mode=='menu'&&UIS=='hub'&&cp&&cp.w==3&&cp.p.own.includes(1),'Main Menu from the store keeps the run (with what was bought)');
ok(has('CONTINUE · DAVE&#39;S HOUSE WAVE 4'),'the main menu offers to continue it');
cpResume();ok(mode!='menu'&&P.own.includes(1)&&wave>=3,'continuing picks the run back up');
mode='play';pauseMenu();ok(has('PAUSED')&&has('LEAVE THE RUN')&&has("runExit('m')")&&has("runExit('e')")&&!has("runExit('c')"),'pause: resume, options and the ways out (no campaign map in free play)');
runExit('e');ok(has('End this run?'),'End Run asks first');rxGo('e');ok(mode=='over'&&has('RUN ENDED')&&has('MAIN MENU')&&has('NEW GAME')&&has('TRY AGAIN')&&has('id=ovgo'),'end screen: Main Menu, New Game, Try Again');ok(!cpOK(),'ending the run clears it');
setGM('c');mapId=0;sel=0;S.dlc=1;start();mode='play';pauseMenu();ok(has("runExit('c')")&&has('LIVES LEFT'),'campaign pause has Campaign Map and lives');runExit('c');ok(has('Go to the campaign map?'),'asks first');rxGo('c');ok(mode=='menu'&&UIS=='cmap','goes to the campaign map');
setGM('c');mapId=0;start();P.hp=0;P.inv=0;mode='play';lifeDeath();ok(has('YOU WERE EATEN')&&has('lifeMenu()')&&has('lifeMap()')&&has('lifeCont()'),'life lost: Main Menu, Campaign Map, Continue');lifeMap();ok(UIS=='cmap','Campaign Map from the life screen');
setGM('f');lobby();ok(mode=='lobby'&&has('PLAYER 1')&&has('lbMap(-1)')&&has('lbMode')&&has('MAIN MENU'),'split-screen lobby on one screen with the top bar');menu();
options(0);ok(has('nxtop')&&has('MAIN MENU')&&has('OPTIONS'),'older screens get the shared top bar');menu();
// ---------- stage 3: tab pages ----------
hubTab('surv');ok(HUBX=='surv'&&has('SURVIVORS · ')&&has('SIGNATURE PERK')&&/PLAY(ING)? AS /.test(hx_()),'Survivors tab: grid, perk, mastery and Play as');
mastery(1);ok(has('NOT RECRUITED YET')&&has('🔒 BEAT THE WAVE 20 BOSS ON')&&!has('ROBOT')&&!has('Robot'),'a locked survivor says where to recruit them, and nothing about who they are');svPlay(1);ok(sel==0,'a locked survivor cannot be picked');
mastery(0);svPlay(0);ok(UIS=='hub'&&HUBX==null&&has('Playing as <b>Dave'),'Play as goes back to the Play tab with that survivor');
hubTab('prog');ok(has('PLAYER LEVEL')&&has('POINTS TO SPEND')&&has('DAILY')&&has('WEEKLY')&&has('ALL CHALLENGES'),'Progress: skills with the challenges beside them');
S.ac.sp=2;selSk('spd');ok(has('LEARN · 1 PT'),'picking a skill shows LEARN');buySk();ok(S.ac.sk.spd==1&&S.ac.sp==1,'learning a skill');resetSk();
chals();ok(HUBX=='prog'&&has('class="hubsub"')===false&&has('hubsub')&&has('new in'),'Progress: challenges page');
titles();ok(has('TITLES · ')&&has('BADGES'),'Progress: titles and badges page');
lbOpen();ok(has('ALL MAPS')&&has('Best free-play wave'),'Progress: leaderboards page');
ok(nxKey('escape')&&UIS=='hub','Esc on a tab page goes back to Play');
setGM('c');mapId=0;survs();ok(UIS=='surv'&&has('SELECT A SURVIVOR')&&has('START')&&has('Mastery LV')&&has('BACK'),'survivor picker in the new look');viewS(1);ok(SV==0&&sel==0&&!has('ROBOT'),'the campaign picker has no recruits to look at');setGM('f');survs();viewS(1);ok(SV==1&&sel==0&&/GO TO [A-Z]/.test(hx_()),'a locked survivor in the Free Play picker points to their map');setGM('c');survs();viewS(0);
console.log('TOTAL errors',errs.length,errs);`;
globalThis.LOG=m=>require("fs").writeSync(2,m+"\n");new Function("docL","ivs","errs","started_",out)(docL,ivs,errs);
