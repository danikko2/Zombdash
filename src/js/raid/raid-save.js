//# raid/raid-save.js — keeping a raid: the checkpoint one can go on from tomorrow, CONTINUE on the campaign map, what is carried from Iron Throat to Day Zero (Dec 25, 2026)
// One raid is kept on the device (localStorage zd_raid; split screen: zd_raidm), beside the wave checkpoint of the other maps (system/phones-checkpoints-crashlog.js), and never thrown away by starting another map. It is
// written at every checkpoint, cleared room, found file and gun, and it is handed out by cpOK() in the same form (c.rd = 1, c.rn = the place's name), so the main menu, the campaign map and the pause screen offer it without
// knowing what a raid is. All lives gone: it stays, with full lives, where RAIDN.cont allows it (not on Hard: there that half begins anew). Beaten or DISCARD: gone.
const RAIDK_='zd_raid',raidKey=()=>PL.length>1&&MPn?'zd_raidm':RAIDK_;
const raidMode0=()=>TUT||typeof PTX!='undefined'&&PTX||typeof TRX!='undefined'&&TRX||typeof DYNLAB!='undefined'&&DYNLAB;
function raidSave(R){R=R||raidE();if(!R||R.won||!R.cp||raidMode0())return;try{const st=(L,v)=>L.filter(e=>e.st==v).map(e=>e.id),V=Object.values(R.V),B=Object.values(R.B);
 localStorage[raidKey()]=JSON.stringify({v:1,rd:1,t:Date.now(),an:S.ac.name,gm:'c',m:R.m,np:PL.length,d:DIF(),ci:PL[0].ci||0,w:wave,rn:raidCpName(R),k:kills,L:LIVES,p:{cash:PL[0].cash},ps:PL.map(raidKit),
  R:{run:Math.round(R.run),deaths:R.deaths,J:R.J,cp:R.cp,fl:[...R.fl],en:[...R.en],op:[...R.op],se:R.ZL.filter(z=>z.sn).map(z=>z.id),sd:[...R.sd],wk:[...R.wk],fi:[...R.fi],us:[...R.us],E:st(R.EL,3),H:st(R.HL,2),B:st(B,3),V:st(V,3),C:Object.keys(R.C).filter(c=>R.C[c].done),A:R.AL.map((a,i)=>a.st==2?i:-1).filter(i=>i>=0),x:R.x?1:0,own:typeof R.D0.save=='function'?raidCall(R.D0.save,R):undefined}})}catch(e){raidErr('save',e)}}
function raidSvRead(k){try{const c=JSON.parse(localStorage[k]||'null');return c&&c.v==1&&c.rd&&c.R&&raidPlan(c.m)?c:null}catch(e){return null}}
// the raid that is offered to this account (one player), or null
function raidSvOK(){const c=raidSvRead(RAIDK_);return c&&c.an===S.ac.name&&c.np==1&&CH[c.ci]&&mOpen(S.ac,c.d,c.m)?c:null}
function raidSaveClear(m){for(const k of[RAIDK_,'zd_raidm'])try{const c=JSON.parse(localStorage[k]||'null');if(c&&(m==null||c.m===m)&&(k===RAIDK_)===(!MPn))delete localStorage[k]}catch(e){try{delete localStorage[k]}catch(x){}}}
// put a kept raid back into a fresh state (raidStart)
function raidLoad(R,c){const Q=c.R,arr=a=>Array.isArray(a)?a:[];for(const k of['fl','en','op','sd','wk','fi','us'])R[k]=new Set(arr(Q[k]));R.run=+Q.run||0;R.deaths=+Q.deaths||0;R.J=Math.max(0,Math.min(R.J_.length,+Q.J||0));kills=+c.k||0;
 for(const id of arr(Q.se)){const z=R.Z[id];if(z){z.sn=1;z.k=1;z.st=-9}}for(const id of arr(Q.E)){const e=R.E[id];if(e)e.st=3}for(const id of arr(Q.H)){const h=R.H[id];if(h){h.st=2;h.k=1;h.E.st=3;if(h.o)raidPiece(h.o).st=2}}for(const id of arr(Q.B)){if(R.B[id])R.B[id].st=3}
 for(const id of arr(Q.V)){const v=R.V[id];if(v){v.st=3;R.ca.add(id);if(v.o)raidPiece(v.o).st=3}}for(const id of arr(Q.C))if(R.C[id])R.C[id].done=1;for(const i of arr(Q.A))if(R.AL[i])R.AL[i].st=2;
 for(const n in R.F){const f=R.F[n];if(R.fi.has(f.n)&&f.o)raidTakeOut(f.o)}for(const o of raidStuff())if(R.us.has(o.id))raidPiece(o).st=2;
 LIVES=+c.L>0?+c.L:[4,3,1][DIF()];R.cp=Q.cp&&Array.isArray(Q.cp.at)?Q.cp:{id:null,at:[R.D0.start.slice(0,2)]};raidGive(arr(c.ps));stgUp(R.cp.at);for(const p of PL)p.a=Math.PI/2;if(typeof R.D0.load=='function')raidCall(R.D0.load,R,Q.own);R.rx=Q.x?1:0}
// ----- offered where the others are -----
{const o0=cpOK;cpOK=function(){const c=o0.apply(this,arguments),r=raidSvOK();return r&&(!c||r.t>(c.t||0))?r:c}}
{const r0=cpResume;cpResume=function(){const c=cpOK();return c&&c.rd?raidResume(c):r0.apply(this,arguments)}}
function raidResume(c){c=c||raidSvOK();if(!c){sfx('deny');return menu()}sfx('click');setGM('c');CREP=null;S.dlc=c.d;mapId=c.m;S.mp=c.m;sel=c.ci;CMLB=0;RAIDSV=c;try{start()}finally{RAIDSV=null}}
// (DISCARD: the one that was shown)
function cpDrop(){const c=cpOK();if(c&&c.rd)raidSaveClear(c.m);else cpClear()}
{const x0=rxCan;rxCan=function(){const R=raidE();return R&&!MPn&&!R.won&&!raidMode0()?1:x0.apply(this,arguments)}}
{const g0=rxGo;rxGo=function(d){const R=raidE();if(R&&d!='e'&&!MPn)raidSave(R);return g0.apply(this,arguments)}}
// ----- all lives gone -----
const raidCanGo=()=>!!raidD(RAIDN.cont);
{const v0=over;over=function(q){const R=raidE();if(R&&!R.won&&!(!q&&GMD=='c'&&LIVES>1&&!CWIN&&mode=='play')){if(!q){if(raidCanGo()){LIVES=0;raidSave(R)}else raidSaveClear(R.m)}R.over=1}return v0.apply(this,arguments)}}
// what the end screen says and offers (ui/run-screens.js asks): null when there is nothing to go on from
function raidEndGo(){const c=GMD=='c'&&!CWIN&&raidPlan(mapId)&&raidSvRead(MPn?'zd_raidm':RAIDK_);return c&&c.m===mapId&&c.d===DIF()&&c.np===Math.max(1,PL.length)?{t:'CONTINUE · FROM '+c.rn,js:MPn?'startMP()':'raidResume()',s:'No lives left. You can go on from '+raidLow(c.rn)+', with your guns and Scrap and full lives.'}:GMD=='c'&&!CWIN&&raidPlan(mapId)?{t:'TRY AGAIN',js:MPn?'startMP()':'start()',s:'No lives left: next time '+MP[mapId].n+' starts again at the front door.'}:null}
const raidLow=s=>s=='THE FRONT DOOR'?'the front door':s=='THE WAY OUT'?'the start of the way out':String(s).charAt(0)+String(s).slice(1).toLowerCase();
// split screen: the same table goes on by itself where it stopped (START OVER is on the pause screen)
function raidMpSave(){const c=MPn&&raidSvRead('zd_raidm');return c&&c.m===mapId&&c.d===DIF()&&c.np===PL.length&&PL.every((p,i)=>c.ps[i]&&c.ps[i].ci===(p.ci||0))?c:null}
function raidOver0(){raidSaveClear(mapId);LIVES=0;mode='play';over(1);MPn?startMP():start()}
{const q0=encPause;encPause=function(){const h=q0.apply(this,arguments),R=raidE();if(!R||R.won||R.cp&&R.cp.id==null&&!R.J)return h;return(h||'')+'<button data-q=1 class="np pzo" onclick="raidAskOver()">START THIS RAID OVER<small>from the front door, with nothing</small></button>'}}
function raidAskOver(){const b=ui.querySelector&&[...ui.querySelectorAll('button')].find(q=>/raidAskOver/.test(q.getAttribute('onclick')||''));if(!b){raidOver0();return}sfx('click');b.setAttribute('onclick','raidOver0()');b.innerHTML='REALLY START OVER?<small>everything done in this raid is lost; files and guns you found stay yours</small>'}
// ----- from one half to the next: what everybody had in his hands when the first was won goes into the second, every time it is begun from its front door -----
const RAIDCK='zd_raidc';
function raidCarry(R){const n=R.D0.next;if(n==null)return;try{localStorage[RAIDCK]=JSON.stringify({v:1,t:Date.now(),an:S.ac.name,m:n,ps:PL.map(raidKit)})}catch(e){}}
function raidCarried(){try{const c=JSON.parse(localStorage[RAIDCK]||'null');return c&&c.v==1&&c.m===mapId&&c.an===S.ac.name&&Array.isArray(c.ps)&&c.ps.length>=PL.length?c.ps:null}catch(e){return null}}
