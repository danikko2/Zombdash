//# raid/raid.js — the raid itself: rooms, encounters, what opens what, checkpoints (Dec 25, 2026)
//# A raid is a campaign map without waves (game/stages.js: STG.id=='raid'): one works through a building room by room. What happens where is data, one plan per map: RAID[map id] (raid/plan-throat.js, plan-dayzero.js).
//# The whole format with an example: docs/map-format.md, "Raids". In short: Z rooms, D doors, E encounters, H reactors, C checkpoints, J the task line, F files, V cases with a gun, S the voice, B bosses, X the way out,
//# A anything else ({on: condition, do: function or words}). Conditions are words (raidCond): 'guard' a flag, 'enter:zone', 'in:zone', 'all:zone', 'open:door', 'near:x,y,r', 'clear:enc', 'run:enc', 'woke:enc', 'file:3',
//# 'case:id'; & and, | or, ! not.
//# For the maps' and the bosses' own code: raidE() the state or null, raidFlag(f), raidHas(f), raidSay(key), raidOpen/raidShut/raidLock (world/raid-doors.js), raidK(id) how far a reactor is (0 … 1), raidSpawn({…}) a group now,
//# raidBossDone(id); RAIDBOSS[id] = {go, upd, again, over, hud, view, left, dev, devs}. A function in place of a word (go, done, upd of an entry) is called as f(R, entry).
//# Other files: raid-hud.js (the screen, rooms not seen yet), raid-voice.js, raid-files.js, raid-escape.js, raid-numbers.js (RAIDN).
const RAID={},RAIDBOSS={},RAIDM={27:'IRON THROAT',28:'DAY ZERO'};
const raidE=()=>STG&&STG.id=='raid'?STG:null;
// the plan of map m of the campaign (null: none, or an empty one)
const raidPlan=m=>{const j=typeof BIMF!='undefined'&&BIMF[m],D=j&&RAID[j.id];return D&&D.start?D:null};
const raidErr=(k,e)=>raidSay0(k,e);
// ================= words: flags, events, conditions =================
function raidFlag(f,v){const R=raidE();if(!R||!f)return;if(v===0||v===false){R.fl.delete(f);return}for(const q of String(f).split(/[ ,]+/))if(q&&!R.fl.has(q)){R.fl.add(q);R.lmp=1;raidEv('flag',q)}}
const raidHas=f=>{const R=raidE();return!!R&&R.fl.has(f)};
// what has just happened, for whoever wants to know (tests, bots): R.log keeps the last 60
function raidEv(k,a){const R=raidE();if(!R)return;R.log.push([+R.run.toFixed(1),k,a]);if(R.log.length>60)R.log.shift()}
const RAIDCN=new Map();
function raidCond(s){if(s==null||s==='')return()=>true;if(typeof s=='function')return s;if(Array.isArray(s)){const L=s.map(raidCond);return R=>L.every(f=>f(R))}let f=RAIDCN.get(s);if(f)return f;
 const O=String(s).split('|').map(a=>a.split('&').map(t=>{t=t.trim();let n=0;while(t[0]=='!'){n^=1;t=t.slice(1).trim()}const g=raidTerm(t);return n?R=>!g(R):g}));f=R=>O.some(a=>a.every(t=>t(R)));RAIDCN.set(s,f);return f}
function raidTerm(t){const i=t.indexOf(':'),k=i<0?'':t.slice(0,i),a=i<0?t:t.slice(i+1);switch(k){case'':return R=>R.fl.has(a);case'enter':return R=>R.en.has(a);case'in':return()=>PL.some(p=>alive(p)&&p.rz===a);case'all':return()=>{const L=PL.filter(alive);return L.length>0&&L.every(p=>p.rz===a)};case'seen':return R=>{const z=R.Z[a];return!!z&&z.sn>0};
 case'open':return R=>R.op.has(a);case'near':{const[x,y,r]=a.split(',').map(Number);return()=>PL.some(p=>alive(p)&&Math.hypot(p.x-x,p.y-y)<(r||80))}case'clear':return R=>!!(R.E[a]&&R.E[a].st==3||R.H[a]&&R.H[a].st==2);case'run':return R=>!!(R.E[a]&&R.E[a].st==2||R.H[a]&&R.H[a].st==1);
 case'woke':return R=>R.wk.has(a);case'file':return R=>R.fi.has(+a);case'case':return R=>R.ca.has(a)||!!(R.V[a]&&R.V[a].st>0);case'any':return()=>true}return R=>R.fl.has(t)}
// a condition made only of what players do in a place (whoever is in that room can stand there from the moment it is seen)
const raidPlacey=s=>typeof s=='string'&&s.split(/[|&]/).every(t=>/^\s*(enter|open|near|in|all):/.test(t));
// ================= rooms =================
function raidBoxes(z){const out=[],add=r=>out.push([Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])]);if(z.r)add(z.r);for(const r of z.rs||[])add(r);
 if(z.p){const P=z.p,Y=P.map(p=>p[1]),y0=Math.min(...Y),y1=Math.max(...Y);let pr=[];for(let y=y0;y<y1-.01;y+=16){const e=Math.min(y+16,y1),m=(y+e)/2,X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]>m)!==(b[1]>m))X.push(a[0]+(b[0]-a[0])*(m-a[1])/(b[1]-a[1]))}X.sort((p,q)=>p-q);const now=[];for(let i=0;i+1<X.length;i+=2){const u=pr.find(q=>Math.abs(q[0]-X[i])<1&&Math.abs(q[2]-X[i+1])<1);if(u){u[3]=e;now.push(u)}else{const q=[X[i],y,X[i+1],e];out.push(q);now.push(q)}}pr=now}}return out}
const raidIn=(z,x,y,m=0)=>{for(const b of z.b)if(x>=b[0]-m&&x<b[2]+m&&y>=b[1]-m&&y<b[3]+m)return true;return false};
// the room a spot lies in (the smallest one that has it), or null
// (asked a thousand times a second: squares of 128 px know which rooms touch them)
function raidZoneGrid(R){const C=128,w=Math.ceil(WW/C)+1,h=Math.ceil(WH/C)+1,G=new Array(w*h);for(const z of R.ZL)for(const b of z.b)for(let y=Math.max(0,(b[1]-24)/C|0);y<=Math.min(h-1,(b[3]+24)/C|0);y++)for(let x=Math.max(0,(b[0]-24)/C|0);x<=Math.min(w-1,(b[2]+24)/C|0);x++){const i=y*w+x,L=G[i]||(G[i]=[]);if(!L.includes(z))L.push(z)}R.zg={C,w,G,n:R.ZL.length,ww:WW}}
function raidZoneAt(x,y,m){const R=raidE();if(!R)return null;let L=R.ZL;if(!(m>24)&&x>=0&&y>=0&&x<WW&&y<WH){if(!R.zg||R.zg.n!==L.length||R.zg.ww!==WW)raidZoneGrid(R);L=R.zg.G[(y/R.zg.C|0)*R.zg.w+(x/R.zg.C|0)];if(!L)return null}let b=null;for(const z of L)if((!b||z.ar<b.ar)&&raidIn(z,x,y,m))b=z;return b}
const raidMid=z=>{let b=z.b[0];for(const q of z.b)if((q[2]-q[0])*(q[3]-q[1])>(b[2]-b[0])*(b[3]-b[1]))b=q;return[(b[0]+b[2])/2,(b[1]+b[3])/2]};
// a place by its name: [x,y], a zone, 'door:id' or a door's id, a reactor, a piece of the map
function raidAt(a){const R=raidE();if(!a)return null;if(Array.isArray(a))return a;if(!R)return null;const s=String(a);if(s.startsWith('door:')||R.D[s]){const d=R.D[s.replace(/^door:/,'')];return d&&d.d?[d.d.x,d.d.y]:null}if(R.H[s])return[R.H[s].x,R.H[s].y+26];if(R.V[s]&&R.V[s].o)return[R.V[s].o.x,R.V[s].o.y+24];if(R.Z[s])return R.Z[s].at||raidMid(R.Z[s]);const o=raidObj(s);return o?[o.x,o.y+20]:null}
// a room is known from now on: its cover melts away from where it was first seen
function raidSee(id,x,y){const R=raidE(),z=R&&(typeof id=='string'?R.Z[id]:id);if(!z||z.sn)return;z.sn=1;z.st=R.t;if(x==null){const m=raidMid(z);x=m[0];y=m[1]}z.sx=x;z.sy=y;raidEv('see',z.id);if(typeof raidUncover=='function')raidUncover(z)}
// looking about: rays from every player. What they reach through an opening is known from then on; what they reach only through glass or bars (a window, a glass wall, a cell door) is looked into: dimmed, as long as somebody looks
const RAIDRAY=30,raidSeeThru=w=>w[4]==2||!!(w.rdo&&(w.rdo.K.gl||w.rdo.K.bars))||!!w.gls;
function raidLook(R){R.lk=(R.lk||0)+.618;for(const p of PL){if(!alive(p))continue;for(let i=0;i<RAIDRAY;i++){const a=(i+R.lk%1)/RAIDRAY*6.2832,c=Math.cos(a)*11,s=Math.sin(a)*11;let x=p.x,y=p.y+6,z0=null,gl=0;for(let k=0;k<42;k++){x+=c;y+=s;if(x<0||y<0||x>WW||y>WH)break;let stop=0;for(const w of wlAt(x,y)){const b=w.rdo?w:w.b0||w;if(!(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3]))continue;if(raidSeeThru(w)){if(w[4]!=2||w.rdo||w.gls)gl=1;continue}stop=1;break}if(stop)break;if(k%2)continue;const z=raidZoneAt(x,y);if(z&&z!==z0){z0=z;if(!z.sn&&!z.D.hid){if(gl)z.gt=R.t;else raidSee(z,x,y)}}}}}}
// the walls one can look through: glass, and what a map names (RAIDGLS: wall styles)
const RAIDGLS=new Set(['glass','sglass','sgdoor','window_x']);
function raidGlassMark(){const V=HS&&HS.PV,B=new Set();if(!V)return;const k=(x,y,w,h)=>x+','+y+','+w+','+h;for(const w of V.W)if(w.w&&RAIDGLS.has(w.s))B.add(k(w.w.x,w.w.y,w.w.w,w.w.h));if(B.size)for(const b of WL){const q=cmBox0(b);if(B.has(k(q[0],q[1],q[2],q[3])))b.gls=1}}
function raidZonesUpd(R,dt){for(const p of PL){if(!alive(p)){continue}const z=raidZoneAt(p.x,p.y+4)||raidZoneAt(p.x,p.y+4,14);p.rz=z?z.id:null;if(!z)continue;if(!z.sn)raidSee(z,p.x,p.y);if(!R.en.has(z.id)){R.en.add(z.id);raidEv('enter',z.id);if(z.D.n&&!z.D.seen){R.nm={t:0,s:z.D.n}}if(typeof z.D.go=='function')raidCall(z.D.go,R,z)}
  p.rzl=z.id}
 R.lt-=dt;if(R.lt<=0){R.lt=.14;raidLook(R);for(const z of R.ZL){if(!z.sn&&z.see&&z.see(R))raidSee(z);z.pk=!z.sn&&(z.gt!=null&&R.t-z.gt<.7||!!z.D.from&&PL.some(p=>alive(p)&&z.D.from.includes(p.rz)))}}
 for(const z of R.ZL){const t=z.sn||z.pk?1:0;if(z.k!==t){z.k=t?Math.min(1,z.k+dt/(z.sn?.55:.35)):Math.max(0,z.k-dt/.35);if(z.pk&&z.k>0||!z.pk&&!z.sn&&z.k===0)if(typeof raidPeek=='function')raidPeek(z)}if(z.sn&&typeof z.D.upd=='function')raidCall(z.D.upd,R,z,dt)}}
function raidCall(f,...a){if(typeof f!='function')return;try{return f(...a)}catch(e){raidErr('plan function '+(f.name||''),e)}}
// ================= the start =================
const raidOn=m=>!!raidPlan(m);
function raidBuild(){build()}
// what the run is made of, from the plan (a fresh one, or one kept: sv, raidSaved)
function raidMake(D){const R={id:'raid',t:0,run:0,D0:D,m:mapId,key:HS.CM,fl:new Set(),en:new Set(),op:new Set(),wk:new Set(),fi:new Set(),ca:new Set(),us:new Set(),sd:new Set(),log:[],J:0,lt:0,deaths:0,mbl:[],Z:{},ZL:[],E:{},EL:[],D_:null,H:{},HL:[],V:{},F:{},B:{},C:{},AL:[],vq:[],nm:null,boss:null,now:null,cp:null,x:null,won:0};
 for(const id in D.Z||{}){const d=D.Z[id],z={id,D:d,b:raidBoxes(d),sn:d.seen?1:0,k:d.seen?1:0,st:-9,at:d.at||null,see:d.see?raidCond(d.see):null,ar:0};z.ar=z.b.reduce((s,b)=>s+(b[2]-b[0])*(b[3]-b[1]),0);R.Z[id]=z;R.ZL.push(z)}
 STG=R;R.D={};const DL=raidDoors(),named=new Set();for(const id in D.D||{}){const p=D.D[id],d=raidDoor(p.o||id),by=p.by||'near',e={id,p,d,by:by=='use'||by=='none'||by=='never'?by:'near',need:raidCond(p.need||(by!='use'&&by!='near'&&by!='none'&&by!='never'?by:'')),sl:0,was:0};if(!d)raidErr('plan: door '+id+' ('+(p.o||id)+') is not on the map');else{named.add(d);d.rd=e;d.hardGl=p.hard?1:0;d.soft=p.brk?1:0}R.D[id]=e}
 for(const d of DL)if(!named.has(d)){const id='#'+(d.id||DL.indexOf(d)),e={id,p:{},d,by:'near',need:raidCond(''),sl:0,was:0};d.rd=e;R.D[id]=e}
 let i=0;const es=Object.keys(D.E||{});for(const id of es){const d=D.E[id],zn=d.zone||(R.Z[id]?id:null),e={id,D:d,z:zn&&R.Z[zn]||null,st:0,on:raidCond(d.on||(zn?'enter:'+zn:'any:')),set:d.set?raidCond(d.set):null,plc:!d.on||raidPlacey(d.on),lv:d.lv??null,ix:i++/Math.max(1,es.length-1)};raidEncZero(e);{const c=/(?:^|[&| ])case:(\w+)/.exec(typeof d.on=='string'?d.on:'');e.cs=c?c[1]:null}R.E[id]=e;R.EL.push(e);if(zn&&!R.Z[zn])raidErr('plan: encounter '+id+' names a zone that is not there: '+zn)}
 for(const id in D.H||{}){const d=D.H[id],o=d.o?raidObj(d.o):null,x=d.at?d.at[0]:o?o.x:0,y=d.at?d.at[1]:o?o.y+30:0,z=R.Z[d.z||id]||raidZoneAt(x,y),h={id,D:d,o,x,y,z,k:0,st:0,need:raidCond(d.need)};h.E=raidEncZero({id:'@'+id,D:{w:d.w||[],seal:d.seal||[]},z,st:0,lv:d.lv??null,h});R.H[id]=h;R.HL.push(h)}
 for(const id in D.V||{}){const d=D.V[id],o=raidObj(d.o||id);R.V[id]={id,D:d,o,st:0};if(!o)raidErr('plan: case '+id+' ('+(d.o||id)+') is not on the map');else{const P_=raidPiece(o);P_.gun=d.gun;P_.st=0}}
 for(const n in D.F||{}){const d=D.F[n],o=raidObj(d.o||'file-'+n);R.F[n]={n:+n,D:d,o,need:raidCond(d.need)};if(!o)raidErr('plan: file '+n+' ('+(d.o||'file-'+n)+') is not on the map')}
 for(const id in D.B||{}){const d=D.B[id];R.B[id]={id,D:d,z:R.Z[d.z||id]||null,on:raidCond(d.on||'enter:'+(d.z||id)),st:0}}
 for(const id in D.C||{}){const d=D.C[id];R.C[id]={id,D:d,z:R.Z[d.z||id]||null}}
 for(const a of D.A||[])R.AL.push({D:a,on:raidCond(a.on),st:0,t:0});for(const s of D.S||[])R.AL.push({D:s,on:raidCond(s.on),st:0,t:0,say:s.k});
 R.J_=(D.J||[]).map(j=>({D:j,till:raidCond(j.till)}));R.end=raidCond(D.end||'none');return R}
// put the doors as a run finds them at its start (or as it left them)
function raidDoorsStart(R,keep){for(const id in R.D){const e=R.D[id],d=e.d;if(!d)continue;d.seal=0;d.in=null;const open=keep?R.op.has(id)&&!e.p.auto&&e.p.st!='shutagain':e.p.st=='open';e.was=open?1:0;d.lock=open?0:e.need(R)&&e.by!='none'&&e.by!='never'?0:1;d.dl=0;if(open)raidOpen(d,0);else raidShut(d,0);d.to=open?1:0}}
function raidStart(){const D=raidPlan(mapId);if(!D)return;const sv=RAIDSV||raidMpSave();RAIDSV=null;raidHook();raidMake(D);raidGlassMark();const R=STG;R.t=0;kills=0;raidPcAll();if(sv)raidLoad(R,sv);else{const c=raidCarried();const[x,y,a]=D.start;stgUp(x,y);for(const p of PL){p.a=a??Math.PI/2;p.inv=1.5}if(c)raidGive(c);else for(const p of PL)p.cash+=D.scrap||0;R.cp={id:null,at:[[x,y]],a}}
 for(const p of PL){try{amFill(p)}catch(e){}p.rz=null}wave=raidWave(R);if(typeof wrkS=='function'){if(!WRKMAP[HS.CM])WRKMAP[HS.CM]={hard:{has:()=>true},hardW:new Set()};wrkS()}raidAmbStart(R);raidDoorsStart(R,!!sv);for(const n in R.F)if(raidFileHad(+n))R.fi.add(+n);if(typeof raidCover=='function')raidCover(R);raidZonesUpd(R,.01);raidQuietUpd(R,1);if(D.go)raidCall(D.go,R);raidEv('start',sv?1:0);music(raidMusic(R));if(sv){R.nm={t:0,s:raidCpName(R)};if(R.rx)raidXGo(R)}}
let RAIDSV=null;
// what the campaign map says of the two (a map's own words come first)
if(!STGI[27])STGI[27]={goal:'No waves here. Get in, light both reactors, take the lift down',boss:'GENERAL PANIC',small:'IN COMMAND',sub:'there is no reason to panic. That is an order',lob:'a raid: two reactors and a general',done:'Iron Throat has been opened'};
if(!STGI[28])STGI[28]={goal:'Find out how it began. Then get out, fast',boss:'DR. QUILL',small:'IN CHARGE OF THE CURE',sub:'would like to be hard to get rid of',lob:'a raid: the laboratories, and the way out',done:'Day Zero is behind you'};
// ================= every frame (in place of the waves) =================
function raidUpd(dt){const R=STG;if(R.won){raidWonUpd(R,dt);return}R.run+=dt;wave=raidWave(R);const P0=PL[0];P=P0;if(R.nm&&(R.nm.t+=dt)>3.2)R.nm=null;raidDoorsTick(dt);raidZonesUpd(R,dt);if(R.lmp){R.lmp=0;raidLampsUpd(R)}raidLampQ(R,dt);raidAmbUpd(R,dt);raidDoorsUpd(R,dt);raidUses(R);
 // (once everything comes down nobody waits in a room any more, no door is sealed, no boss begins)
 if(!R.x){for(const e of R.EL)raidEncUpd(R,e,dt);for(const h of R.HL)raidReact(R,h,dt)}raidCaseUpd(R,dt);raidActsUpd(R,dt);if(!R.x)raidBossUpd(R,dt);raidCpUpd(R);raidTask(R);raidCount(R,dt);raidQuietUpd(R,0);if(R.x)raidXUpd(R,dt);else if(R.D0.X&&!R.xd&&raidCond(R.D0.X.on)(R))raidXGo(R);if(typeof raidVoiceUpd=='function')raidVoiceUpd(R,dt);if(MPn)raidRdUpd(R,dt);if(R.D0.upd)raidCall(R.D0.upd,R,dt);
 P=PL[0];if(R.svs&&!R.won&&PL.some(alive)){R.svs=0;raidSave(R)}if(R.end(R)&&!R.won)raidWin(R)}
// the wave the strength of whoever comes now follows (from w0 in the first room to w1 in the last one)
function raidWave(R){const D=R.D0,n=R.J_.length,u=n?Math.min(1,R.J/Math.max(1,n-1)):0;return Math.max(1,Math.round((D.w0??8)+((D.w1??17)-(D.w0??8))*u))}
// everything that is said, opened or done when something else is so (A and S of the plan), once each (rep: again whenever it is so anew)
function raidActsUpd(R,dt){for(const a of R.AL){if(a.st==2)continue;const D=a.D;if(a.st==0){if(!a.on(R))continue;a.st=1;a.t=+D.dt||0}if(a.st==1){a.t-=dt;if(a.t>0)continue;a.st=D.rep?3:2;if(a.say)raidSay(a.say,D.now);else raidDo(R,D.do)}if(a.st==3&&!a.on(R))a.st=0}}
// what a plan can have done: a function, or words: 'open:d1', 'shut:d1', 'lock:d1', 'unlock:d1', 'smash:d1', 'flag:x', 'say:key', 'see:zone', 'shake:.4', 'sound:name'; more than one in a list
function raidDo(R,w){if(!w)return;if(typeof w=='function'){raidCall(w,R);return}if(Array.isArray(w)){for(const q of w)raidDo(R,q);return}const s=String(w),i=s.indexOf(':'),k=i<0?s:s.slice(0,i),a=i<0?'':s.slice(i+1),d=R.D[a];switch(k){case'open':if(d&&d.d){d.sl=0;d.d.lock=0;raidOpen(d.d);R.op.add(a)}break;case'shut':if(d&&d.d)raidShut(d.d);break;case'lock':if(d)d.lk=1;break;case'unlock':if(d){d.lk=0;d.free=1}break;case'smash':if(d&&d.d)raidDoorSmash(d.d);break;
 case'flag':raidFlag(a);break;case'say':raidSay(a);break;case'see':raidSee(a);break;case'shake':shk=Math.max(shk,+a||.3);break;case'sound':sfx(a);break;default:raidErr('plan: what is '+s+'?')}}
// ================= doors: who may, what opens them =================
const raidDoorD=(d,p)=>{const h=d.w/2,u=d.hz?p.x-d.x:p.y+8-d.y,v=d.hz?p.y+8-d.y:p.x-d.x;return Math.hypot(Math.max(0,Math.abs(u)-h),v)};
function raidDoorsUpd(R,dt){for(const id in R.D){const e=R.D[id],d=e.d;if(!d||d.smash)continue;const free=!e.sl&&!e.lk&&e.by!='none'&&e.by!='never'&&(e.free||e.need(R));if(d.seal!==(e.sl?1:0)){d.seal=e.sl?1:0;raidPcNew(d.pc)}if(d.to===0||e.sl)raidLock(d,free?0:1);
  if(free&&d.to===0&&e.by=='near'&&!R.x&&PL.some(p=>alive(p)&&raidDoorD(d,p)<(e.p.r||RAIDN.near)&&raidSide(R,e,p)))raidOpenBy(R,e);
  if(e.come>0){e.come-=dt;if(e.come<=0&&e.sl)raidShut(d)}   // (somebody came in through it while the room is shut)
  if(e.p.auto&&d.to===1&&!e.sl){e.at=(PL.some(p=>!p.dead&&raidDoorD(d,p)<(e.p.r||RAIDN.near)+14)?+e.p.auto:(e.at||0)-dt);if(e.at<=0)raidShut(d)}}}
// (side: a short cut opens only for somebody who stands in that room, until it has been opened once)
const raidSide=(R,e,p)=>!e.p.side||R.op.has(e.id)||[].concat(e.p.side).includes(p.rz);
function raidOpenBy(R,e){raidOpen(e.d);if(!R.op.has(e.id)){R.op.add(e.id);raidEv('open',e.id)}}
// a room is sealed: once somebody is in it, everybody is waited for (RAIDN.fetch s), then those left behind are fetched and the doors shut
function raidSeal(R,q,dt){// q: {ids, z, st 0 waiting 1 shut, t}
 if(!q.ids.length){q.st=1;return 1}const z=q.z,L=PL.filter(alive),out=z?L.filter(p=>!raidIn(z,p.x,p.y+4)):[];if(q.st==0){if(z&&out.length==L.length)return 0;q.t+=dt;if(!out.length||q.t>=RAIDN.fetch){if(out.length)raidFetch(R,q,out);q.st=1;for(const id of q.ids){const e=R.D[id];if(!e||!e.d){raidErr('plan: seal names a door that is not there: '+id);continue}e.sl=(e.sl||0)+1;e.was=e.d.to;if(z){const n=e.d.hz?raidIn(z,e.d.x,e.d.y+34):raidIn(z,e.d.x+34,e.d.y);e.d.in=n?1:-1}raidShut(e.d)}raidEv('seal',q.n||'');return 1}return 0}
 // (somebody got out behind one that came in, or walked back in after his life: he is fetched too)
 if(z&&out.length&&out.length<L.length){q.o=(q.o||0)+dt;if(q.o>RAIDN.fetch){q.o=0;raidFetch(R,q,out)}}else q.o=0;return 1}
function raidUnseal(R,q){if(q.st!=1)return;q.st=2;for(const id of q.ids){const e=R.D[id];if(!e||!e.d)continue;e.sl=Math.max(0,(e.sl||1)-1);if(!e.sl){e.d.in=null;if(e.was||R.op.has(id)&&!e.p.auto)raidOpen(e.d)}}}
function raidFetch(R,q,L){const z=q.z,M=PL.filter(p=>alive(p)&&!L.includes(p)),m=M[0];for(const p of L){const s=m?raidSpot(z,m.x,m.y,10,90)||[m.x,m.y]:raidSpot(z,...raidMid(z),10,160)||raidMid(z);for(let i=0;i<8;i++)pt.push({x:p.x+rnd(-8,8),y:p.y+rnd(-14,10),vx:rnd(-40,40),vy:-rnd(20,80),l:.5,c:'#9ad8ff'});p.x=s[0];p.y=s[1];p.inv=Math.max(p.inv||0,1.2);push(p,9);FT.push({x:p.x,y:p.y-34,t:'KEEP TOGETHER',c:'#9ad8ff',l:1.4})}}
// ================= places =================
const raidFree=(x,y,r)=>{if(x<r||y<r||x>WW-r||y>WH-r||!bl)return false;if(bl[(y/gs|0)*gw+(x/gs|0)])return false;for(const w of wlAt(x,y)){const u=cl(x,w[0],w[0]+w[2]),v=cl(y,w[1],w[1]+w[3]);if((x-u)*(x-u)+(y-v)*(y-v)<r*r)return false}return true};
// a free spot in a zone near x, y (within d)
function raidSpot(z,x,y,r,d){for(let i=0;i<60;i++){const a=Math.random()*6.283,q=(i/60)*d+Math.random()*20,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q;if((!z||raidIn(z,u,v+4))&&raidFree(u,v,r)&&los({x,y},{x:u,y:v}))return[u,v]}return null}
// a random free spot in a zone: not near a player, not on top of another one; hid: out of everybody's sight
function raidAny(z,r,o={}){const B=z.b,T=z.ar;let best=null;for(let i=0;i<90;i++){let k=Math.random()*T,b=B[0];for(const q of B){k-=(q[2]-q[0])*(q[3]-q[1]);if(k<=0){b=q;break}}const x=b[0]+r+Math.random()*Math.max(1,b[2]-b[0]-r*2),y=b[1]+r+Math.random()*Math.max(1,b[3]-b[1]-r*2-8);if(!raidFree(x,y,r+2))continue;const dp=Math.min(...PL.map(p=>p.dead?1e9:Math.hypot(p.x-x,p.y-y)));if(dp<(o.far??RAIDN.far)){if(!best)best=[x,y];continue}
  if(o.L&&o.L.some(q=>Math.hypot(q.x-x,q.y-y)<(q.r||r)+r+4)){if(!best||i>60)best=[x,y];continue}if(o.hid&&PL.some(p=>!p.dead&&Math.hypot(p.x-x,p.y-y)<700&&los(p,{x,y}))){best=[x,y];continue}return[x,y]}return best}
// ================= whoever is in it =================
// types that may not be in the game yet (51 to 55): somebody like them until they are
const RAIDALT={51:2,52:2,53:1,54:0,55:3},raidT=t=>ZT[t]&&!ZT[t].mb?t:RAIDALT[t]??0;
// a zombie that has not noticed anybody: z.rd = {st: 'stand' | 'wall' | 'eat' | 'sit' | 'patrol' | 'look', a the way it faces, t s until it is up}. It goes through garZ, the game's hook for those who only stand there (z.gz)
function raidHold(z,st,a){z.rd={st:st||'stand',a:a??Math.random()*6.283,t:null,g:z.gz||0,ph:Math.random()*9,x:z.x,y:z.y};z.gz=1;z.gf=z.rd.a;return z}
function raidWakeZ(z,t){if(z.rd&&z.rd.t==null)z.rd.t=t==null?rnd(RAIDN.wake[0],RAIDN.wake[1]):t}
// (hung in when the first raid begins, so that it comes before what is loaded after this file)
let RAIDHK=0;function raidHook(){if(RAIDHK)return;RAIDHK=1;const g0=garZ;garZ=function(z,dt){return z.rd?raidDorm(z,dt):g0.apply(this,arguments)}}
function raidDorm(z,dt){const D=z.rd,T=ZT[z.t],R=raidE();if(z.hp<=0)return 1;const E=R&&(R.E[z.rz]||null);
 if(D.t!=null){D.t-=dt;if(!D.f&&D.t<.32){D.f=1;FT.push({x:z.x,y:z.y-34-(T.r>16?18:0),t:'!',c:'#ff5a4a',l:.6})}const q=PL.filter(alive).sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y))[0];if(q){const w=Math.atan2(q.y-z.y,q.x-z.x);let d=w-z.gf;d=Math.atan2(Math.sin(d),Math.cos(d));z.gf+=d*Math.min(1,dt*9)}
  if(D.t<=0){z.gz=D.g||0;z.gf=null;z.rd=null;z.vt=rnd(.3,2.5);return z.gz?1:0}}
 else{if(z.hp<z.m0-.01){raidWakeZ(z,.12);if(E)raidNoticed(R,E,z)}else if(E&&(D.c=(D.c||Math.random()*.3)-dt)<=0){D.c=.25+Math.random()*.1;for(const p of PL)if(alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<RAIDN.see&&los(z,p)){raidNoticed(R,E,z);break}}
  z.vt=(z.vt??rnd(1,8))-dt;if(z.vt<=0){z.vt=rnd(6,14);sfx(ZV[z.t]||'groan',z.x,z.y,.45)}
  if(D.st=='patrol'){raidStroll(z,T,dt)}else if(D.st=='run')raidXRun(z,T,dt);else if(D.st=='eat'){// crumbs, and now and then a look over the shoulder
   D.et=(D.et??Math.random())-dt;if(D.et<=0){D.et=rnd(.35,.9);for(let i=0;i<2;i++)pt.push({x:z.x+Math.cos(z.gf)*8+rnd(-3,3),y:z.y-10+rnd(-2,2),vx:rnd(-22,22),vy:rnd(-30,10),l:.35,c:i?'#c9a15a':'#8a4a2c'})}D.lk=(D.lk??rnd(4,9))-dt;let d=(D.lk<0?D.a+1.2:D.a)-z.gf;if(D.lk<-1.1)D.lk=rnd(4,10);d=Math.atan2(Math.sin(d),Math.cos(d));z.gf+=d*Math.min(1,dt*5)}else if(D.st=='look'||D.st=='stand'){D.lk=(D.lk??rnd(1,5))-dt;if(D.lk<=0){D.lk=rnd(2,6);D.a+=rnd(-1.4,1.4)}let d=D.a-z.gf;d=Math.atan2(Math.sin(d),Math.cos(d));z.gf+=d*Math.min(1,dt*2)}}
 z.x+=(z.kx||0)*dt;z.y+=(z.ky||0)*dt;z.kx=(z.kx||0)*.85;z.ky=(z.ky||0)*.85;if(!z.mbo)push(z,Math.min(T.r,22));return 1}
// up and down between two places, slowly
function raidStroll(z,T,dt){const D=z.rd,W_=D.w||(D.w=[[D.x,D.y],D.to||raidSpot(raidZoneAt(D.x,D.y),D.x,D.y,Math.min(T.r,22)+4,220)||[D.x,D.y]]);if(D.wt>0){D.wt-=dt;return}const q=W_[(D.wi=(D.wi??1)%2)],dx=q[0]-z.x,dy=q[1]-z.y,d=Math.hypot(dx,dy);if(d<8){D.wi++;D.wt=rnd(.4,1.6);return}const a=Math.atan2(dy,dx);let u=a-z.gf;u=Math.atan2(Math.sin(u),Math.cos(u));z.gf+=u*Math.min(1,dt*5);const v=26*(Math.abs(u)>1?.25:1)*dt;z.x+=dx/d*v;z.y+=dy/d*v}
// somebody of an encounter has noticed them: all of it begins
function raidNoticed(R,E,z){if(!R.wk.has(E.id)){R.wk.add(E.id);raidEv('woke',E.id)}if(E.st<=1&&E.D.wait!==1)E.hot=1;else if(E.st==1)for(const q of zs)if(q.rz===E.id&&q.rd&&Math.hypot(q.x-z.x,q.y-z.y)<130)raidWakeZ(q)}
// ----- one mini-boss: its family (one of 'a|b', or '?' any), its tier 1 to 3 -----
// (harpies fly at 200, over every wall and ceiling: never one by chance, only where a plan names nobody else)
function raidFam(R,f){const all=Object.keys(MBA).filter(a=>!MBA[a].community&&a!='harpy');let L=!f||f=='?'?all:String(f).split('|').filter(a=>MBA[a]);if(L.length>1)L=L.filter(a=>a!='harpy');if(!L.length)return'jug';if(L.length==1)return L[0];const fresh=L.filter(a=>!R.mbl.includes(a)),Q=fresh.length?fresh:L,a=Q[Math.random()*Q.length|0];return a}
function raidMb(R,f,tier,x,y,role){const a=raidFam(R,f);R.mbl.push(a);if(R.mbl.length>6)R.mbl.shift();const A=MBA[a],D=A.tiers[Math.max(0,Math.min(A.tiers.length-1,(tier||1)-1))],z=mbMake(D.t,x,y,{wave,role:role||'dedicated'});for(let i=0;i<3;i++)mbWall(z);return z}
// ----- making one, from somewhere -----
// E.q: who is still to come: {t type | mb, how, …}. One of them now; false when there was no place
function raidOne(R,E,it){const src=it.at;if((src.k=='wall'||src.k=='door'&&it.sm)&&!raidKnock(R,E,it))return'wait';const r=it.mb?26:Math.min(ZT[raidT(it.t)].r,22);let x,y,st='',a=null,z=null;const put=(u,v)=>{x=u;y=v};
 if(Array.isArray(src)){const L=Array.isArray(src[0])?src:[src],q=L[(it.i||0)%L.length];put(q[0]+(it.i>=L.length?rnd(-16,16):0),q[1]+(it.i>=L.length?rnd(-16,16):0));a=q[2]!=null?q[2]*Math.PI/180:null}
 else if(src.k=='vents'){const L=src.L;if(!L.length)return raidOne(R,E,{...it,at:{k:'hid'}});const o=L[(E.vn=(E.vn||0)+1)%L.length],P_=raidPiece(o),wall=+(o.vr??0)>=.5;if(!P_.st){P_.st=1;raidPcNew(raidPp(o));sfx('gclang',o.x,o.y,.8);for(let i=0;i<9;i++)pt.push({x:o.x+rnd(-16,16),y:o.y+rnd(-8,8),vx:rnd(-90,90),vy:-rnd(20,120),l:.5,c:i%2?'#9aa39b':'#4b534d'})}const b=o.r?[Math.cos((o.r+90)*Math.PI/180),Math.sin((o.r+90)*Math.PI/180)]:[0,1];put(o.x+(wall?b[0]*(r+10):0),o.y+(wall?b[1]*(r+12):0));if(!raidFree(x,y,Math.min(r,10))){const q=raidSpot(null,o.x+b[0]*20,o.y+b[1]*20,r,70);if(q)put(...q)}st='rise'}
 else if(src.k=='wall'){const q=raidWallBreak(R,E,src);put(q[0]+q[2]*(r+4),q[1]+q[3]*(r+6));a=Math.atan2(q[3],q[2])}
 else if(src.k=='door'){const e=R.D[src.d],d=e&&e.d;if(!d)return raidOne(R,E,{...it,at:{k:'hid'}});if(it.sm&&!d.smash){const n=raidDoorIns(E,d);raidDoorSmash(d,d.hz?(n>0?Math.PI/2:-Math.PI/2):(n>0?0:Math.PI));R.op.add(src.d)}
  if(d.smash&&it.sm){const n=raidDoorIns(E,d);put(d.x+(d.hz?0:n*(r+8)),d.y+(d.hz?n*(r+10):0))}else{const n=d.in!=null?-d.in:E.z&&raidIn(E.z,d.x+(d.hz?0:34),d.y+(d.hz?34:0))?-1:1,u=rnd(-.3,.3)*d.w;put(d.x+(d.hz?u:n*(r+26)),d.y+(d.hz?n*(r+30):u));e.come=1.1;if(d.to===0)raidOpen(d)}}
 else if(src.k=='lockers'){const L=src.L.filter(o=>!raidPiece(o).st);const o=L.length?L[Math.random()*L.length|0]:src.L[0];if(!o)return raidOne(R,E,{...it,at:{k:'hid'}});raidPiece(o).st=1;raidPcNew(raidPp(o));sfx('prtbang',o.x,o.y,.8);const f=(o.r||0)*Math.PI/180+Math.PI/2;put(o.x+Math.cos(f)*(r+8),o.y+Math.sin(f)*(r+10));for(let i=0;i<8;i++)pt.push({x:x+rnd(-8,8),y:y-rnd(0,30),vx:Math.cos(f)*rnd(30,140),vy:Math.sin(f)*rnd(30,140),l:.4,c:'#9aa39b'})}
 else{const q=E.z?raidAny(E.z,r,{L:it.L,hid:src.k=='hid',far:src.k=='drop'?60:undefined}):null;if(!q)return false;put(...q);if(src.k=='rise')st='rise';if(src.k=='drop')st='drop';if(src.k=='hid'&&PL.some(p=>!p.dead&&los(p,{x,y})))st='rise'}
 const w0=wave;if(E.lv!=null)wave=E.lv;try{if(it.mb)z=raidMb(R,it.mb,it.tier,x,y,it.role);else z=mk(raidT(it.t),x,y)}finally{wave=w0}z.rz=E.id;if(!it.mb){z.ph=Math.random()*9;push(z,r)}else{const h=raidD(RAIDN.mbH);if(h>0&&h!==1){z.hp*=h;z.mh*=h}if(z.mbo&&z.mbo.dk)z.mbo.dk*=raidD(RAIDN.mbD)}
 if(it.rd)raidHold(z,it.rd,a??it.a);else if(st=='rise'&&!z.mbo)zRise(z);else if(st=='drop'&&!z.mbo){z.rdp={t:0,T:.55};z.alt=150;z.ri=z.rT=.0001;z.rdT=1}zs.push(z);if(it.L)it.L.push({x,y,r});return z}
// a group (or: raidSpawn({z:[[0,6]], at:'vents:v1', zone:'mess', rz:'mess'}) from a map's own code): who comes, and from where → items
function raidSrc(R,E,at,o){if(at==null)return{k:'spread'};if(Array.isArray(at))return at;const s=String(at),i=s.indexOf(':'),k=i<0?s:s.slice(0,i),a=i<0?'':s.slice(i+1);
 if(k=='vents'||k=='lockers'){let L=a?a.split(',').map(q=>raidObj(q.trim())).filter(Boolean):(CMOB||[]).filter(q=>(k=='vents'?q.k=='rvent':/lock/.test(q.k))&&E.z&&raidIn(E.z,q.x,q.y,20));if(!L.length)raidErr('plan: '+s+': nothing of that name'+(E.z?' in '+E.z.id:''));return{k,L}}
 if(k=='door')return{k,d:a};if(k=='wall'){const q=a.split(','),x=+q[0],y=+q[1];if(isFinite(x)&&isFinite(y))return{k,x,y,open:/open/.test(q[2]||'')};raidErr('plan: '+s+': wall:x,y')}if(k=='zone')return{k:'spread'};return{k:['spread','rise','drop','hid'].includes(k)?k:'spread'}}
function raidItems(R,E,g,near){const out=[],kn=raidD(RAIDN.num)*(1+RAIDN.plNum*Math.max(0,PL.length-1)),src=raidSrc(R,E,g.at),L=[],P_=Array.isArray(src)?src.length:0;let i=0;for(const[t,n]of g.z||[]){const m=g.fix||t>50||P_?n:Math.max(1,Math.round(n*kn));for(let j=0;j<m;j++)out.push({t,at:src,i:i++,L,rd:near?g.as||'stand':null,a:g.a!=null?g.a*Math.PI/180:null})}
 for(const[k,role]of[['mb','dedicated'],['el','elite']])for(const[f,tr]of g[k]||[])if(tr==null||raidD(tr)>0)out.push({mb:f||'?',tier:Math.max(1,raidD(tr||1)+raidD(RAIDN.mbT)),role,at:src,sm:g.smash?1:0,i:i++,L,rd:near?'stand':null,gap:RAIDN.mbGap});return out}
function raidSpawn(o){const R=raidE();if(!R)return[];const E=o.rz&&R.E[o.rz]||{id:o.rz||'free',z:R.Z[o.zone]||null,lv:null},out=[];for(const it of raidItems(R,E,o,!!o.as)){const z=raidOne(R,E,it);if(z)out.push(z)}return out}
// ================= encounters =================
function raidEncZero(e){Object.assign(e,{st:0,gi:0,gt:0,t:0,q:[],sp:0,hot:0,lh:0,sl:{ids:(e.D.seal||[]).slice(),z:e.z,st:0,t:0,n:e.id}});return e}
const raidLeft=E=>{let n=0;for(const z of(raidE()&&raidE().za)||zs)if(z.rz===E.id&&z.hp>0)n++;for(const z of nq)if(z.rz===E.id)n++;return n};
// the first group stands there before anything has begun (unless it comes from somewhere)
const raidThere=g=>!!g&&(g.as||g.at==null||Array.isArray(g.at)||g.at==='spread')&&g.at!=='hid';
function raidEncSet(R,E){if(E.st!=0)return;E.st=1;const W_=E.D.w||[];while(E.gi<W_.length&&(E.gi==0||W_[E.gi].pre)){const g=W_[E.gi];if(!raidThere(g))break;const[s,o]=raidSplit(g);if(s)raidShape(R,E,s,true);for(const it of raidItems(R,E,o,true))raidOne(R,E,it);E.gi++}E.n0=raidLeft(E);raidEv('set',E.id)}
// whoever stands there in a way of his own (a line of shields, a medic, a mini-boss) does not go through raidDorm: one of them hurt or killed, or a player before them, counts as noticed too (not sleepers and Strangers: those only when hurt)
function raidSetUpd(R,E,dt){E.wc=(E.wc||0)-dt;if(E.wc>0)return;E.wc=.2;let n=0,w=null;for(const z of zs){if(z.rz!==E.id||!(z.hp>0))continue;n++;if(z.rd||w)continue;if(z.m0!=null&&z.hp<z.m0-.01||z.t!=51&&z.t!=54&&z.t!=55&&PL.some(p=>alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<RAIDN.see&&los(z,p)))w=z}for(const z of nq)if(z.rz===E.id)n++;if(w||n<(E.n0||0))raidNoticed(R,E,w||{x:0,y:0})}
// types that come in a shape of their own (HRRSP: a line of shields, a sleeping shift), and the rest of the group
const raidHrr=t=>t>50&&typeof HRRSP!='undefined'&&!!HRRSP[t]&&!!ZT[t]&&!ZT[t].mb;
function raidSplit(g){const S_=(g.z||[]).filter(([t])=>raidHrr(t));return S_.length?[{...g,z:S_},{...g,z:g.z.filter(q=>!S_.includes(q))}]:[null,g]}
function raidShape(R,E,g,hold){for(const[t,n]of g.z){const L=Array.isArray(g.at)?(Array.isArray(g.at[0])?g.at:[g.at]):null,m=L?L.length:1;for(let i=0;i<m;i++){let q=L?L[i]:null;if(!q&&E.z)q=raidAny(E.z,30,hold?{}:{hid:1});if(!q)continue;const a=q[2]!=null?q[2]*Math.PI/180:g.a!=null?g.a*Math.PI/180:Math.PI/2;let Z_=[];const w0=wave;if(E.lv!=null)wave=E.lv;try{Z_=HRRSP[t](q[0],q[1],L&&L.length>1?Math.max(1,Math.round(n/L.length)):n,{a,...(g.o||{})})||[]}catch(e){raidErr('HRRSP '+t,e)}finally{wave=w0}for(const z of Z_){z.rz=E.id;if(hold&&g.as)raidHold(z,g.as,a);if(!zs.includes(z)&&!nq.includes(z))zs.push(z)}}}}
function raidEncGo(R,E){if(E.st==2||E.st==3)return;if(E.st==0)raidEncSet(R,E);E.st=2;E.t=E.gt=0;E.lh=0;R.now=E;for(const z of zs)if(z.rz===E.id&&z.rd&&E.D.wake!==0)raidWakeZ(z);if(E.D.go){if(typeof E.D.go=='function')raidCall(E.D.go,R,E);else raidSay(E.D.go)}raidEv('go',E.id);if(E.D.seal&&E.D.seal.length)sfx('rsting',null,null,.8);music(raidMusic(R))}
function raidGroup(R,E,g){if(typeof g.go=='function')raidCall(g.go,R,E);else if(g.go)raidSay(g.go);const[s,o]=raidSplit(g);if(s)raidShape(R,E,s,false);E.q.push(...raidItems(R,E,o,false))}
// ordinary ones, mini-bosses: how many alive at once
const raidCap=()=>LMX?RAIDN.capLow:RAIDN.cap;
function raidQueue(R,E,dt){E.sp-=dt;let n=0;while(E.q.length&&E.sp<=0&&zs.length+nq.length<raidCap()&&n++<4){const it=E.q[0],got=raidOne(R,E,it);if(got==='wait'){E.sp=.5;break}if(got===false&&(it.tr=(it.tr||0)+1)<20){E.sp=.2;break}E.q.shift();E.sp+=it.gap||RAIDN.gap}if(E.sp<0)E.sp=0}
function raidEncUpd(R,E,dt){if(E.st==3||R.boss&&E.st<2)return;const D=E.D;
 if(E.st==0&&(E.set?E.set(R):E.plc&&E.z&&(E.z.sn||E.z.pk)))raidEncSet(R,E);
 if(E.st<=1&&(E.hot||E.on(R)&&raidCaseOk(R,E)))raidEncGo(R,E);if(E.st==1)raidSetUpd(R,E,dt);if(E.st!=2){if(E.st==1&&typeof D.upd=='function')raidCall(D.upd,R,E,dt);return}
 E.t+=dt;E.gt+=dt;const shut=raidSeal(R,E.sl,dt),left=raidLeft(E),W_=D.w||[];if(typeof D.upd=='function')raidCall(D.upd,R,E,dt);
 if(E.gi<W_.length&&!E.q.length){const g=W_[E.gi];let go=E.gi==0;if(!go){const gl=raidO(g.left),gd=raidO(g.dt),a=gl!=null&&left<=gl,b=gd!=null&&E.gt>=gd,c=g.on!=null&&raidCond(g.on)(R);go=a||b||c||gl==null&&gd==null&&g.on==null&&!left}if(go){raidGroup(R,E,g);E.gi++;E.gt=0;E.lh=0}}
 raidQueue(R,E,dt);raidStray(R,E,left,dt);
 if(E.gi>=W_.length&&!E.q.length&&shut&&(typeof D.clear=='function'?raidCall(D.clear,R,E):D.over?raidCond(D.over)(R):!left))raidEncDone(R,E)}
function raidEncDone(R,E){const D=E.D;E.st=3;E.q=[];raidUnseal(R,E.sl);if(R.now===E)R.now=null;if(D.flag)raidFlag(D.flag);raidPay(R,D.scrap,D.heal);if(D.say)raidSay(D.say);if(typeof D.done=='function')raidCall(D.done,R,E);else if(D.done)raidSay(D.done);for(const id in R.V){const v=R.V[id];if(v.D.e===E.id&&v.st==1)raidCaseWon(R,v)}raidEv('clear',E.id);R.svs=1;sfx('clear',null,null,.7);music(raidMusic(R))}
// a cleared room: Scrap for everybody, the fallen get up, a little health
// the fallen of a table get up beside somebody who stands
function raidUp(){const L=PL.filter(alive),m=L[0]||PL[0];for(const p of PL)if(p.dead||p.dn){p.dead=0;p.dn=0;p.rv=0;p.hp=Math.max(1,Math.ceil(p.mx*.5));p.inv=2;p.eat=null;if(m&&m!==p){p.x=m.x+rnd(-20,20);p.y=m.y+rnd(-20,20);push(p,9)}}}
function raidPay(R,n,h){const L=PL.filter(alive),m=L[0]||PL[0],F_=PL.filter(p=>p.dead||p.dn);raidUp();for(const p of PL){if(n){p.cash+=Math.round(n*raidD(RAIDN.scr)*(1+.05*(P=p,rk('cash'))))}if(!F_.includes(p))p.hp=Math.min(p.mx,p.hp+(h??raidD(RAIDN.heal)))}P=PL[0];if(n)FT.push({x:m.x,y:m.y-44,t:'+'+Math.round(n*raidD(RAIDN.scr))+' SCRAP',c:'#ffcf40',l:1.8})}
// the last few of a room: whoever cannot be reached, or has not been seen for long, comes to them
function raidStray(R,E,left,dt){E.lh+=dt;if(left!==E.ll){E.ll=left;E.lh=Math.min(E.lh,RAIDN.lost*.4)}if(E.q.length||!left)return;E.sc=(E.sc||0)-dt;if(E.sc>0)return;E.sc=.7;const F=zsF();for(const z of zs){if(z.rz!==E.id||z.hp<=0||z.rd||z.ri>0||z.und||z.lp||z.tk)continue;const w=zsW(F,z.x,z.y),near=PL.some(p=>alive(p)&&Math.hypot(p.x-z.x,p.y-z.y)<260&&los(z,p));if(near){z.rlo=0;continue}z.rlo=(z.rlo||0)+.7;if(w<0&&z.rlo>5||left<=RAIDN.lostN&&E.lh>RAIDN.lost&&z.rlo>8){const p=rndAlive(),q=E.z?raidAny(E.z,Math.min(ZT[z.t].r,26),{far:120}):raidSpot(null,p.x,p.y,18,260);if(q){z.x=q[0];z.y=q[1];z.rlo=0;z.lx=null;if(z.mbo)mbWall(z);else if(z.t<51)zRise(z)}}}}
// whoever turns up in a room that is being fought for belongs to it (a brood, the halves of a splitter, an Overlord's own)
function raidCount(R,dt){const E=R.now||R.HL.map(h=>h.E).find(e=>e.st==2)||null;for(const z of zs){if(z.rz===undefined)z.rz=E?E.id:'free';if(z.rdp){const d=z.rdp;d.t+=dt;const u=Math.min(1,d.t/d.T);z.alt=150*(1-u*u);z.ri=.05;if(u>=1){z.alt=0;z.ri=0;z.rdp=null;sfx('hard',z.x,z.y,1);for(let i=0;i<8;i++)pt.push({x:z.x+rnd(-10,10),y:z.y+14,vx:rnd(-90,90),vy:-rnd(10,60),l:.4,c:i%2?'#8d877c':'#b9b2a4'})}}}}
// ================= reactors =================
const raidK=id=>{const R=raidE(),h=R&&R.H[id];return h?h.st==2?1:h.k:0},raidReactor=id=>{const R=raidE(),h=R&&R.H[id];return h?{st:['idle','run','on'][h.st],k:h.st==2?1:h.k,t:h.t||0}:{st:'on',k:1,t:0}};
function raidReactGo(R,h){if(h.st)return;h.st=1;h.k=0;h.t=0;h.hf=0;h.kl=0;h.kn=0;h.os=[];const E=raidEncZero(h.E);E.st=2;E.rs=0;R.now=E;if(h.o){raidPiece(h.o).st=1}sfx('rcbtn',h.x,h.y,1.2);const D=h.D;if(D.go)typeof D.go=='function'?raidCall(D.go,R,h):raidSay(D.go);raidEv('reactor',h.id);music(raidMusic(R))}
function raidReact(R,h,dt){if(h.st!=1)return;const D=h.D,E=h.E,T=raidD(D.T)||RAIDN.rT,inn=PL.some(p=>alive(p)&&(!h.z||raidIn(h.z,p.x,p.y+4,6)));h.t+=dt;E.t+=dt;h.inn=inn;const shut=raidSeal(R,E.sl,dt);if(typeof D.upd=='function')raidCall(D.upd,R,h,dt);
 if(h.k<1&&shut)h.k=inn?Math.min(1,h.k+dt/T):Math.max(0,h.k-RAIDN.rBack*dt);
 const W_=D.w||[];while(E.gi<W_.length&&h.k>=(W_[E.gi].t??(E.gi/Math.max(1,W_.length)))){raidGroup(R,E,W_[E.gi]);E.gi++}
 raidShutters(R,h);h.kl-=dt;if(h.k<1&&h.kl<=0){h.kn++;h.kl=h.kn<5?2.6:9;sfx('rklax',h.x,h.y,(h.kn<5?.7:.34)*(raidVoice()?.45:1))}
 if(!h.hf&&h.k>=.5){h.hf=1;if(D.half)raidGroup(R,E,D.half);if(D.mid)typeof D.mid=='function'?raidCall(D.mid,R,h):raidSay(D.mid)}
 // the rush: a stream of them as long as the bar is not full
 const S_=D.rush,left=raidLeft(E);if(S_&&h.k<1&&h.t>(S_.dly??1.5)){E.rs-=dt;if(E.rs<=0){const own=(v,k)=>Array.isArray(v)?raidD(v):+v*raidD(k),big=zs.some(z=>z.rz===E.id&&z.hp>0&&z.mbo);E.rs=(S_.gap?own(S_.gap,RAIDN.rK):raidD(RAIDN.rGap))/(1+.4*Math.max(0,PL.length-1))*(big?RAIDN.rBig:1)*rnd(.7,1.3);const most=(S_.max?own(S_.max,RAIDN.rM):raidD(RAIDN.rAlive))*(1+.3*Math.max(0,PL.length-1));if(left+E.q.length<most&&zs.length<raidCap()){const t=mbMix(S_.mix||{0:7,1:3,2:1})??0;E.q.push(...raidItems(R,E,{z:[[t,1]],at:h.os.length&&Math.random()<.6?'door:'+h.os[Math.random()*h.os.length|0]:S_.at||'vents',fix:1},false))}}}
 raidQueue(R,E,dt);raidStray(R,E,left,dt);
 if(h.k>=1){if(!h.pl){h.pl=1;E.q=[];raidPulse(R,h)}const big=zs.some(z=>z.rz===E.id&&z.hp>0&&raidBig(z));if(!big)raidReactDone(R,h)}}
// shutters of the plan (shut: ['s1', ['s2', .4], …]) roll up one after another while it runs; whoever waited behind them comes, and the stream of the dead comes through them too
function raidShutters(R,h){const L=h.D.shut;if(!L||h.k>=1)return;L.forEach((q,i)=>{const id=Array.isArray(q)?q[0]:q,at=Array.isArray(q)?q[1]:(i+.6)/(L.length+1),e=R.D[id];if(h.os.includes(id)||h.k<at)return;h.os.push(id);if(!e||!e.d){raidErr('plan: shut names a door that is not there: '+id);h.os.pop();h.D.shut=L.filter(x=>x!==q);return}e.d.lock=0;raidOpen(e.d,1.9);R.op.add(id);raidEv('shutter',id)})}
// which side of a door is the room's: 1 south or east of it
const raidDoorIns=(E,d)=>d.in!=null?d.in:E.z&&raidIn(E.z,d.x+(d.hz?0:34),d.y+(d.hz?34:0))?1:-1;
// somebody big is behind that door or that wall: three blows, dust falls, then it gives way. (1 = now)
function raidKnock(R,E,it){const q=it.at,d=q.k=='door'?(R.D[q.d]||{}).d:null,x=d?d.x:q.x,y=d?d.y:q.y;if(q.k=='door'&&(!d||d.smash||d.k>.5))return 1;it.kn=(it.kn||0)+1;if(it.kn>3)return 1;shk=Math.max(shk,.1+.07*it.kn);sfx('rknock',x,y,.7+.2*it.kn);if(typeof wrkDust=='function'&&HS.WRK)wrkDust(x,y,2+it.kn,34,'#cfc4b2',60,26);for(let i=0;i<5+it.kn*3;i++)pt.push({x:x+rnd(-50,50),y:y+rnd(-6,10),vx:rnd(-20,20),vy:rnd(10,60),l:rnd(.3,.7),c:i%2?'#b9b2a4':'#8d877c'});return 0}
// a piece of the wall at x, y (about 130 wide) falls into the room: [x, y, the way in]. What is left of it lies in the hole: one shoots over it, nobody climbs it ('wall:x,y,open': nothing lies there)
function raidWallBreak(R,E,q){const z=E.z,V=HS.PV;if(q.done)return q.done;{const o=(R.wh=R.wh||[]).find(o=>Math.hypot(o[0]-q.x,o[1]-q.y)<50);if(o)return q.done=o[2]}let w=null,bd=60;for(const k of V?V.W:[]){if(k.walk||k.gone)continue;const d=Math.hypot(Math.max(k.x0-q.x,0,q.x-k.x1),Math.max(k.y0-q.y,0,q.y-k.y1));if(d<bd){bd=d;w=k}}
 if(!w){raidErr('plan: wall:'+q.x+','+q.y+': no wall there');const s=z?raidAny(z,26,{hid:1}):null;return q.done=[...(s||[q.x,q.y]),0,0]}
 const hz=w.x1-w.x0>=w.y1-w.y0,cx=(w.x0+w.x1)/2,cy=(w.y0+w.y1)/2,t=(hz?w.y1-w.y0:w.x1-w.x0)/2,n=z?(hz?raidIn(z,q.x,w.y1+30):raidIn(z,w.x1+30,q.y))?1:-1:1,x=hz?q.x:cx,y=hz?cy:q.y,a=(hz?q.x:q.y)-66,b=a+132,dir=hz?(n>0?Math.PI/2:-Math.PI/2):(n>0?0:Math.PI);let ok=0;try{if(typeof wrkCut=='function'&&HS.WRK)ok=wrkCut(w,a,b,{dir,v:330})}catch(e){raidErr('wall',e)}
 shk=Math.max(shk,.8);sfx('rwall',x,y,1.3);if(typeof wrkDust=='function'&&HS.WRK)wrkDust(x+(hz?0:n*20),y+(hz?n*20:0),16,70,'#cfc4b2',70,60);
 if(ok&&!q.open)try{const B=[hz?a-4:x-13,hz?y-13:a-4,hz?b+4:x+13,hz?y+13:b+4];wrkPut(HS.WRK,raidRubble(x,y,b-a,hz,Math.round(x*7+y),30,28),B,'raidrub')}catch(e){raidErr('rubble',e)}
 for(const p of PL)if(alive(p)&&Math.hypot(p.x-x,p.y-y)<130)raidShove(p,Math.atan2(p.y-y,p.x-x)||dir,420);
 q.done=[x+(hz?0:n*t),y+(hz?n*t:0),hz?0:n,hz?n:0];R.wh.push([q.x,q.y,q.done]);return q.done}
// it runs: a wave of air knocks the small ones over for good (Paramedics, Strangers and Thin Air too: nobody shall have to look for the last one of those behind shut doors); mini-bosses, sleepers and shields have to be beaten still
const raidBig=z=>!!z.mbo||z.t===51||z.t===52;
function raidPulse(R,h){sfx('rcpulse',h.x,h.y,1.3);shk=Math.max(shk,.5);rg.push({x:h.x,y:h.y,l:.7,m:.7,r:520,c:'#8ff0d8'});const P0=P;P=PL.find(alive)||P;for(const z of zs)if(z.rz===h.E.id&&z.hp>0&&!raidBig(z)){z.npay=1;const a=Math.atan2(z.y-h.y,z.x-h.x);hurt(z,z.hp+1,Math.cos(a)*300,Math.sin(a)*300)}P=P0}
function raidReactDone(R,h){const D=h.D,E=h.E;h.st=2;h.k=1;h.dt=0;E.st=3;raidUnseal(R,E.sl);if(R.now===E)R.now=null;if(h.o)raidPiece(h.o).st=2;if(D.flag||h.id)raidFlag(D.flag||h.id);raidPay(R,D.scrap??600);if(D.done)typeof D.done=='function'?raidCall(D.done,R,h):raidSay(D.done);raidEv('clear',h.id);raidCp(R,h.id,D.cp||[[h.x,h.y+6],[h.x+28,h.y+6],[h.x-28,h.y+6],[h.x,h.y+32]]);sfx('power',null,null,.6);music(raidMusic(R))}
// ================= bosses =================
// a boss begins: whoever still stands about or hunts in other rooms is gone, and nothing begins anywhere while he fights. (His start sweeps the map; the rooms whose people vanished took that for 'noticed', and a Berserker of the brig came for them in the General's hall.) They stand there again afterwards; a fight that was running begins anew once somebody goes back
function raidStandDown(R){const S_=new Set();for(const e of R.EL)if(e.st==1||e.st==2){S_.add(e.id);const ran=e.st==2;raidUnseal(R,e.sl);raidEncZero(e);if(ran)e.re=1}if(!S_.size)return;zs=zs.filter(z=>!S_.has(z.rz));nq=nq.filter(z=>!S_.has(z.rz));if(R.now&&S_.has(R.now.id))R.now=null}
function raidBossUpd(R,dt){for(const id in R.B){const b=R.B[id];if(b.st==0&&b.on(R)){b.st=1;b.sl={ids:(b.D.seal||[]).slice(),z:b.z,st:0,t:0,n:id};raidEv('bossdoor',id)}if(b.st==1&&raidSeal(R,b.sl,dt)){b.st=2;raidStandDown(R);R.boss={id,b,t:0};const X_=RAIDBOSS[id];raidEv('boss',id);if(X_&&X_.go)raidCall(X_.go,R,b);else{raidErr('boss '+id+': nobody yet (a stand-in comes)');b.si=raidMb(R,'jug',3,...(b.z?raidAny(b.z,40,{})||raidMid(b.z):[PL[0].x+200,PL[0].y]));b.si.rz='@'+id;zs.push(b.si)}music(raidMusic(R))}
  if(b.st==2){R.boss.t+=dt;const X_=RAIDBOSS[id];if(X_&&X_.upd)raidCall(X_.upd,dt);else if(b.si&&!(b.si.hp>0))raidBossDone(id)}}}
function raidBossDone(id){const R=raidE(),b=R&&R.B[id];if(!b||b.st==3)return;b.st=3;b.sl.st=1;raidUnseal(R,b.sl);if(R.boss&&R.boss.id===id)R.boss=null;raidFlag(b.D.flag||id);raidPay(R,b.D.scrap??1500);{const m=PL.find(alive)||PL[0];raidCp(R,id,b.D.cp||[[m.x,m.y]])}if(b.D.done)typeof b.D.done=='function'?raidCall(b.D.done,R,b):raidSay(b.D.done);raidEv('clear',id);music(raidMusic(R))}
const raidBossX=()=>{const R=raidE();return R&&R.boss?RAIDBOSS[R.boss.id]||null:null};
// ================= checkpoints, the task line =================
function raidCp(R,id,at){if(R.cp&&R.cp.id===id)return;R.cp={id,at:(Array.isArray(at)&&at.length?at:[[P.x,P.y]]).map(q=>q.slice())};raidEv('cp',id);raidUp();R.cpt=2.6;sfx('buy',null,null,.6);R.svs=1}
function raidCpUpd(R){if(R.cpt>0)R.cpt-=.016;if(R.now||R.boss||R.x)return;for(const id in R.C){const c=R.C[id];if(!c.z||R.cp&&R.cp.id===id||c.done)continue;if(PL.some(p=>alive(p)&&p.rz===c.z.id)){c.done=1;raidCp(R,id,c.D.at||[raidMid(c.z)])}}}
const raidCpName=R=>{const id=R.cp&&R.cp.id;if(!id)return'THE FRONT DOOR';if(id=='x')return'THE WAY OUT';const h=R.H[id],c=R.C[id];return h?h.D.n||'REACTOR '+(R.HL.indexOf(h)+1):c?c.D.n||c.z&&c.z.D.n||id.toUpperCase():id.toUpperCase()};
function raidTask(R){let n=0;while(R.J<R.J_.length&&R.J_[R.J].till(R)&&n++<50){R.J++;R.jt=R.t}if(n&&R.J<R.J_.length)raidEv('task',R.J)}
const raidJ=()=>{const R=raidE();return R&&R.J<R.J_.length?R.J_[R.J].D:null};
// where the task line sends them now: [x, y], or null
function raidGoal(){const R=raidE();if(!R)return null;if(R.x&&typeof raidXGoal=='function')return raidXGoal(R);const j=raidJ();return j&&j.at?raidAt(j.at):null}
// ================= what one can use (E, A, the button on a touch screen) =================
// {x, y, r how near, t the words, f(p) what it does}: the consoles, doors by hand, cases, files, crates; a plan's or a map's own: raidUse({x,y,r,t,f,on}) or U of the plan
function raidUses(R){const L=[];for(const h of R.HL)if(h.st==0&&h.need(R)&&(!h.z||h.z.sn))L.push({x:h.x,y:h.y,r:RAIDN.use,t:h.D.t||'START THE REACTOR',f:()=>raidReactGo(R,h),big:1});
 for(const id in R.D){const e=R.D[id],d=e.d;if(d&&e.by=='use'&&d.to===0&&!e.sl&&!e.lk&&(e.free||e.need(R))&&!R.x)L.push({x:d.x,y:d.y,d,r:RAIDN.use,t:e.p.t||'OPEN',ok:p=>raidSide(R,e,p),f:()=>raidOpenBy(R,e)})}
 for(const id in R.V){const v=R.V[id];if(v.o&&v.st==0&&raidCond(v.D.need)(R))L.push({x:v.o.x,y:v.o.y+20,r:64,t:'BREAK THE GLASS',f:p=>raidCaseGo(R,v,p),big:1})}
 for(const n in R.F){const f=R.F[n];if(f.o&&!R.fi.has(f.n)&&f.need(R))L.push({x:f.o.x,y:f.o.y+10,r:60,t:'READ',f:p=>raidRead(R,f,p)})}
 for(const o of raidStuff())if(!R.us.has(o.id))L.push({x:o.x,y:o.y+16,r:58,t:o.k=='rammo'?'AMMUNITION':'FIRST AID',ok:p=>o.k=='rammo'||p.hp<p.mx,f:p=>raidSupply(R,o,p)});
 (R.D0.U||[]).forEach((u,i)=>{const id=u.id||'u'+i;if(!R.us.has(id)&&(!u.on||raidCond(u.on)(R))){const q=raidAt(u.at||u.o);if(q)L.push({x:q[0],y:q[1],r:u.r||64,t:u.t||'USE',f:p=>{if(!u.rep)R.us.add(id);raidDo(R,u.do&&typeof u.do=='function'?()=>u.do(R,p):u.do);R.svs=1}})}});
 for(const u of R.ux||[])if(!u.on||u.on(R))L.push(u);R.UL=L}
function raidUse(u){const R=raidE();if(!R)return;(R.ux=R.ux||[]).push(u);return u}
function raidUseAt(p){const R=raidE();if(!R||R.won||!p||!alive(p)||mode!='play'||p.bo)return null;if(p.rfr)return{x:p.x,y:p.y,t:'PUT IT AWAY',hid:1,f:q=>raidRdOff(q)};let b=null,bd=1e9;for(const u of R.UL||[]){if(u.ok&&!u.ok(p))continue;const d=u.d?raidDoorD(u.d,p):Math.hypot(p.x-u.x,(p.y+8-u.y)*1.05);if(d<u.r&&d<bd&&raidZoneNear(u,p)){bd=d;b=u}}return b}
const raidZoneNear=(u,p)=>{const z=raidZoneAt(u.x,u.y);return!z||z.sn>0};
{const g0=gbUse;gbUse=function(p){const u=raidUseAt(p);if(u){sfx('click',u.x,u.y);raidCall(u.f,p);const R=raidE();if(R)raidUses(R);return 1}return g0.apply(this,arguments)}}
{const n0=gbNear;gbNear=function(p){const g=n0.apply(this,arguments);if(g)return g;const u=raidUseAt(p);return u?{open:0,t:u.t}:g}}
let RAIDST=null;const raidStuff=()=>{if(!RAIDST||RAIDST.hs!==HS)RAIDST={hs:HS,L:(CMOB||[]).filter(o=>o.k=='rammo'||o.k=='rmed')};return RAIDST.L};
function raidSupply(R,o,p){R.us.add(o.id);raidPiece(o).st=2;raidPcNew(raidPp(o));if(o.k=='rmed'){for(const q of PL)if(alive(q)&&(q===p||Math.hypot(q.x-p.x,q.y-p.y)<160))q.hp=Math.min(q.mx,q.hp+RAIDN.med);sfx('heal',o.x,o.y);FT.push({x:p.x,y:p.y-36,t:'+'+RAIDN.med+' HEARTS',c:'#9be860',l:1.4});return}for(const q of PL)if(!q.dead)raidAmmoTo(q,RAIDN.ammo);sfx('buy',o.x,o.y);FT.push({x:p.x,y:p.y-36,t:'AMMUNITION FOR EVERYBODY',c:'#ffcf40',l:1.6})}
function raidAmmoTo(p,k){try{amFix(p);const T=new Set(p.own.filter(i=>!amSt(p,i)).map(i=>AMT[i]));for(const t of T)if(AMI[t]&&isFinite(AMI[t].max))p.am[t]=Math.min(AMI[t].max,Math.round((p.am[t]||0)+AMI[t].max*k));amFill(p)}catch(e){raidErr('ammo',e)}}
// ----- the cases: the glass goes, the gun is in one's hands at once, and one's own for good when the guard is dead; dying puts it back -----
function raidCaseGo(R,v,p){if(v.st)return;v.st=1;v.p=p;const P_=raidPiece(v.o);P_.st=1;sfx('encShatter',v.o.x,v.o.y,1);shk=Math.max(shk,.2);for(let i=0;i<22;i++)pt.push({x:v.o.x+rnd(-22,22),y:v.o.y-rnd(10,50),vx:rnd(-150,150),vy:-rnd(10,140),l:.6,c:i%2?'#dff2f8':'#b8dae6'});if(v.D.say)raidSay(v.D.say);raidEv('case',v.id);raidCaseWon(R,v);const E=R.E[v.D.e];if(E&&E.st<2)v.gt=RAIDN.guard}
// (the owner, Dec 24: yours for good once you hold it. So: the glass breaks, it is in one's hands, and a breath later its guard is there; after a lost life the guard waits until somebody comes back into the room)
// (E.re: the same for every fight that was lost once: it begins again when somebody is there again, not while they stand at the checkpoint)
const raidCaseOk=(R,E)=>{if(!E.cs&&!E.re)return true;const v=E.cs&&R.V[E.cs];return!(v&&v.gt>0)&&(!E.z||PL.some(p=>alive(p)&&p.rz===E.z.id))};
function raidCaseUpd(R,dt){for(const id in R.V){const v=R.V[id];if(v.gt>0&&(v.gt-=dt)<=0){const E=R.E[v.D.e];if(E&&E.st<2)E.hot=1}}}
function raidCaseWon(R,v){v.st=3;R.ca.add(v.id);const p=v.p&&PL.includes(v.p)&&!v.p.dead?v.p:PL.find(alive)||PL[0];raidPiece(v.o).st=3;raidPcNew(raidPp(v.o));if(typeof arsFound=='function')try{arsFound(p,v.D.gun)}catch(e){raidErr('arsFound',e)}raidEv('gun',v.D.gun);R.svs=1}
// ================= quiet: benches, the breather =================
// open in a safe room when nobody is being fought
const raidQuiet=()=>{const R=raidE();return!!R&&!R.now&&!R.boss&&!R.x&&!R.won&&PL.some(p=>alive(p)&&p.rz&&R.Z[p.rz].D.safe)};
function raidQuietUpd(R,first){const q=raidQuiet();if(q!==R.qu||first){R.qu=q;stgOpen(q?1:0)}}
// which music: a boss brings his own
const raidMusic=R=>R.x?'raidx':R.boss?'boss':R.HL.some(h=>h.st==1)?'raidh':R.now?'raidh':'raidw';
// ================= a life lost, the end =================
function raidLife(){const R=STG;R.deaths++;stgClear();SVB=0;for(const e of R.EL)if(e.st==1||e.st==2){raidUnseal(R,e.sl);raidEncZero(e);e.re=1}for(const h of R.HL)if(h.st==1){raidUnseal(R,h.E.sl);raidEncZero(h.E);h.st=0;h.k=0;h.pl=0;if(h.o)raidPiece(h.o).st=0}for(const id in R.V){const v=R.V[id];v.gt=0;if(v.st==1){v.st=0;raidPiece(v.o).st=0}}
 R.now=null;R.vq=[];if(R.boss){const b=R.boss.b,X_=raidBossX();raidUnseal(R,b.sl);b.st=0;R.boss=null;if(X_&&X_.again)raidCall(X_.again)}if(R.x&&typeof raidXLife=='function')raidXLife(R);else stgUp(R.cp.at);for(const p of PL)p.rz=null;raidEv('life',R.deaths);if(R.D0.life)raidCall(R.D0.life,R);music(raidMusic(R));raidSay('life')}
function raidWin(R){R.won=1;R.wt=0;raidEv('won',R.m);raidSaveClear(R.m);raidCarry(R)}
function raidWonUpd(R,dt){R.wt+=dt;raidDoorsTick(dt);raidVoiceUpd(R,dt);if(R.xo&&Math.random()<dt*2.4)shk=Math.max(shk,.14+.2*Math.random());for(const p of PL)p.inv=Math.max(p.inv||0,.6);const D=R.D0;if(R.wt>=(D.wt??(R.xo?2.6:1.2))&&(!(R.vo||R.vq.length)||R.wt>9)&&!CWIN)stgWin(null)}
const raidKit=p=>JSON.parse(JSON.stringify({ci:p.ci||0,cash:p.cash,hp:p.hp,mx:p.mx,ar:p.ar||0,own:p.own,cur:p.cur,mg:p.mg,am:p.am,amx:p.amx,paid:p.paid,ex:p.ex,exp:p.exp,v:p.v||0,arsW:p.arsW}));
function raidGive(L){L.forEach((k,i)=>{const p=PL[i];if(!p||!k)return;const{ci,v,...r}=k;Object.assign(p,JSON.parse(JSON.stringify(r)));p.own=(p.own||[]).filter(g=>WP[g]);if(!p.own.length)p.own=[CH[p.ci||0].w];const P0=P;P=p;try{amFix(p);exFix(p)}catch(e){}P=P0;if(!p.own.includes(p.cur))p.cur=p.own[0];p.hp=Math.max(1,Math.min(p.hp,p.mx));p.dead=0;p.dn=0})}
// ================= a map without its raid =================
{const b0=cmBuild;cmBuild=function(d){const r=b0.apply(this,arguments);try{raidDoors();if(!(typeof BIMF!='undefined'&&!cmIs(mapId)&&GMD=='c'&&raidOn(mapId)&&BIMF[mapId]&&BIMF[mapId].id===d.id))raidGone(RAIDGONE)}catch(e){raidErr('map',e)}return r}}
const RAIDGONE=new Set(['rfile','rcase']);
// ================= stand-ins until their own files bring them (raid-voice.js, raid-files.js, raid-escape.js and raid-hud.js are loaded after this one) =================
function raidPcAll(){for(const d of raidDoors())raidPcNew(d.pc)}
// ================= the stage =================
stgReg({id:'raid',map:raidOn,build:raidBuild,start:raidStart,upd:raidUpd,life:raidLife,
 back:()=>'BACK TO '+raidCpName(STG),again:()=>'from '+raidLow(raidCpName(STG)),
 lv:()=>RAIDM[STG.m]?(STG.m==28?'B2':'B1'):'RAID',left:()=>{const R=STG,E=R.now||(R.HL.find(h=>h.st==1)||{}).E;if(R.x&&typeof raidXClock=='function')return raidXClock(R);const X_=raidBossX(),b=X_&&X_.left?raidCall(X_.left):null;if(b)return b;return E&&E.st==2?'LEFT '+(raidLeft(E)+E.q.length):raidQuiet()?'SAFE':'CLEAR'},
 end:()=>[STG.J+'/'+STG.J_.length,'TASKS DONE'],quiet:raidQuiet,
 view:()=>{const X_=raidBossX();if(X_&&X_.view){const v=raidCall(X_.view);if(v)return v}return STG.vw||null},
 over:()=>{if(typeof raidOver=='function')raidOver(STG);const X_=raidBossX();if(X_&&X_.over)raidCall(X_.over)},
 hud:()=>{if(typeof raidHud=='function')raidHud(STG);const X_=raidBossX();if(X_&&X_.hud)raidCall(X_.hud)},
 pay:win=>{const R=STG,D=raidPlan(R.m);return Math.round((D.pay||2400)*(win?1:Math.min(1,R.J/Math.max(1,R.J_.length))))},
 win:()=>'<h2 style="color:var(--tox)">'+(RAIDM[STG&&STG.m!=null?STG.m:mapId]||'THE RAID')+' CLEARED!</h2>'+(CWIN&&CWIN.nx!=null?'<p class=ovn>'+stgNext(CWIN)+'</p>':''),
 dev:()=>raidDev(),devs:()=>raidDevs()});
