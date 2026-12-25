//# game/stages.js — STAGES: whatever takes over from the waves, for a whole run (a raid) or for the end of one (a boss with a story of its own at wave 20), without a line of its own in the shared code (Dec 25, 2026)
//# stgReg({id:'name', …}) registers one; STG is the state of the one that is on ({id, t, …whatever it keeps}), null while there is none. All the parts are optional but id and upd:
//#   map(m)      true for the campaign maps it takes over from the first moment on (no waves there, no checkpoints of the waves)
//#   build()     builds the level in place of build();   start()  right after it, the players are made: it sets STG=stgNew('id',{…})
//#   w20(m)      true for the campaign maps whose wave 20 is its fight;   go()  starts that (sets STG=stgNew('id',{…})); called in place of the survivor boss, with nothing left of wave 19
//#   upd(dt)     every frame in place of "is the wave over?"; players, zombies and shots go on as always. Zombies that are to come: spawnZ/mk/nq as the waves do
//#   life()      a life is lost: put everybody and everything back where it goes on (stgUp() heals and places the players). Without it the wave starts over, as everywhere (and STG ends)
//#   back()      what stands under LIFE LOST! ('BACK TO THE REACTOR');   again()  '… with your guns and Scrap' on the screen before it ('from the reactor')
//#   lv(), left()  the two small words of the HUD, in place of W12 and LEFT 23;   end()  [number, word] on the result screens in place of the wave
//#   quiet()     true: the benches are open, nobody counts down (BRK={t:1e9,T:1e9,k:3} opens them; stgOpen(1|0) does both)
//#   view()      {z, cam:{x,y}, fz} the picture while it is on (zoom, where it looks, nobody can move), or null
//#   over()      draws in the world, over the light (as speech bubbles);   hud()  draws on the screen, once per picture (split screen: per player, P is whose)
//#   pay(win)    Zombie Pts in place of the waves' (a number);   win()  the html of the win screen (CWIN.stg); stgWin(ci) ends the run as won
//#   dev()       test mode's key U: one step on;   devs()  [[words, js], …] more buttons for the pause screen there
//# STGI[map] = {goal, boss, small, sub}: what the campaign map says of a map with one (what to do, who waits there), for bosses who are no survivors, or (hide: 1) for a survivor whose name is a surprise until he has joined
const STGS=[],STGI={};let STG=null;
const stgReg=s=>{STGS.push(s);return s},stgS=()=>STG?STGS.find(s=>s.id===STG.id)||null:null,stgNew=(id,o)=>Object.assign({id,t:0},o||{}),stgSaid=new Set();
function stgErr(k,e){if(stgSaid.has(k))return;stgSaid.add(k);try{console.warn('stage: '+k,e&&(e.stack||e.message)||e)}catch(x){}}
// one part of the stage that is on, or d when it has none
function stgAsk(k,d,...a){const s=stgS();if(!s||typeof s[k]!='function')return d;try{const v=s[k](...a);return v==null?d:v}catch(e){stgErr(s.id+' '+k,e);return d}}
// may one start at all: the campaign itself, not a custom map in its place, no tutorial, no test run of an editor
const stgFree=()=>GMD=='c'&&!cmIs(mapId)&&!TUT&&!CPR&&!(typeof PTX!='undefined'&&PTX)&&!(typeof DYNLAB!='undefined'&&DYNLAB)&&!(typeof TRX!='undefined'&&TRX);
const stgOfMap=m=>cmIs(m)||typeof ccRep=='function'&&ccRep(m)?null:STGS.find(s=>s.map&&s.map(m))||null,stgBossOf=m=>cmIs(m)||typeof ccRep=='function'&&ccRep(m)?null:STGS.find(s=>s.w20&&s.w20(m))||null;
function stgBuild(){const s=stgFree()&&stgOfMap(mapId);if(s&&s.build)s.build();else build()}
function stgStart(){const s=stgFree()&&stgOfMap(mapId);if(!s)return 0;OPF=0;RXC=0;bxSet('');PRE=0;toSp=0;bossQ=-1;mode='play';ui.innerHTML='';banner=0;nzn='';ep=[];pd=[];fr=[];rg=[];DR=[];FT=[];nq=[];ET=0;P=PL[0];duck(1);s.start();return 1}
// wave 20: 1 when a stage has it
function stgW20(){const s=stgFree()&&stgBossOf(mapId);if(!s)return 0;toSp=0;bossQ=-1;nq=[];s.go();return 1}
function stgUpd(dt){const s=stgS();if(!s){STG=null;return}STG.t+=dt;toSp=0;bossQ=-1;s.upd(dt)}
// a life is lost while one is on: 1 when it has seen to it
function stgLife(){const s=stgS();if(!s||!s.life){STG=null;return 0}LIVES--;LLB=3;pend=0;ET=0;BRK=null;bxSet('');s.life();return 1}
// everybody on his feet again at a place (or places: [[x,y],…], one each)
function stgUp(x,y){const L=Array.isArray(x)?x:null;PL.forEach((p,i)=>{const q=L?L[i%L.length]:[x+[0,28,-28,0][i%4],y+[0,0,0,28][i%4]];p.dead=0;p.dn=0;p.rv=0;p.hp=p.mx;p.inv=3;p.eat=null;p.bn=0;p.dd=0;p.bo=null;p.slk=0;p.x=q[0];p.y=q[1];push(p,9)});P=PL[0]}
// nothing of the fight stays: zombies (keep: those the test lets stay), shots, fires, what was still to come
function stgClear(keep){zs=keep?zs.filter(keep):[];nq=[];ep=[];bs=[];ckClear();pd=[];fr=[];rg=[];RKS=[];GHH=[];GRN=[];ICB=[];GCI=[];GCC=[];pend=0}
const stgQuiet=()=>!!STG&&!!stgAsk('quiet',0),noHurry=()=>!!FNL||stgQuiet();
function stgOpen(on){if(on)BRK={t:1e9,T:1e9,k:3};else{BRK=null;bxSet('');for(const p of PL){p.bo=null;p.rdy=0}}}
const stgView=()=>STG?stgAsk('view',null):null;
// the run is won: everybody gets his maps, points and (ci) the survivor
function stgWin(ci){const s=stgS();if(!s||CWIN)return;campRec(ci==null?null:ci);for(const p of PL)if(p.dn){p.dn=0;p.rv=0;p.hp=Math.max(1,Math.ceil(p.mx*.34))}SCENE=null;CWIN={ci:ci==null?null:ci,m:cCampId(),nx:campNx(),stg:s.id};over(1)}
const stgNext=C=>C.nx!=null?'Next up: '+MP[C.nx].n+'.':cBeat(S.ac)>=SORD.length?'You beat the whole campaign. Every map is open in free play.':'Pick your next map on the campaign map.';
{const c0=cwH;cwH=function(){const C=CWIN,s=C&&C.stg&&STGS.find(q=>q.id===C.stg);if(s&&s.win)try{const h=s.win(C);if(h)return h}catch(e){stgErr(s.id+' win',e)}return c0.apply(this,arguments)}}
{const h0=escHud;escHud=function(){h0();if(STG&&mode=='play'&&X.fillRect){X.save();stgAsk('hud');X.restore();X.globalAlpha=1;X.textAlign='left';X.textBaseline='alphabetic'}}}
{const t0=svTalk;svTalk=function(){t0.apply(this,arguments);if(STG&&mode!='menu'){X.save();stgAsk('over');X.restore();X.globalAlpha=1}}}
// a run without waves keeps no checkpoint of the waves (a raid keeps its own)
{const s0=cpSave;cpSave=function(){if(STG&&stgS()&&stgS().map)return;return s0.apply(this,arguments)}}
{const r0=rxCan;rxCan=function(){return STG&&stgS()&&stgS().map?0:r0.apply(this,arguments)}}
{const o0=cpOK;cpOK=function(){const c=o0.apply(this,arguments);return c&&c.gm=='c'&&!c.cm&&!c.cr&&stgOfMap(c.m)?null:c}}
{const m0=menu;menu=function(){STG=null;return m0.apply(this,arguments)}}
// ================= test mode (switch "Boss intro key"): U, or the pause screen =================
const stgDt=()=>typeof DT=='function'&&DT('encu')&&mode=='play'&&!!STG;
// before the fight, on a map whose wave 20 a stage has: straight to wave 20
const stgTo20=()=>typeof DT=='function'&&DT('encu')&&mode=='play'&&GMD=='c'&&!STG&&!CWIN&&!SCENE&&wave<20&&stgFree()&&stgBossOf(mapId);
{const d0=encDev;encDev=function(){if(stgTo20()){zs.length=0;nq=[];pend=0;toSp=0;bossQ=-1;BRK=null;bxSet('');wave=19;nextWave();return 1}const s=stgDt()?stgS():null;if(!s||!s.dev)return d0.apply(this,arguments);try{s.dev()}catch(e){stgErr(s.id+' dev',e)}return 1}}
{const q0=encPause;encPause=function(){const h=q0(),s=stgS();if(!s||!s.devs||!(typeof DT=='function'&&DT('encu')))return h;let L=[];try{L=s.devs()||[]}catch(e){stgErr(s.id+' devs',e)}return (h||'')+(L.length?'<div class=pzl><span class=cwk>TEST MODE</span><div class=pzlb>'+L.map(([n,js])=>`<button data-q=1 class=nb onclick="resume();${js}">${n}</button>`).join('')+'</div></div>':'')}}
