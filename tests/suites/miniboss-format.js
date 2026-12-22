// Boss definitions (miniboss/format.js, abilities.js, rules.js): abilities shared between bosses, several of one kind with
// their own numbers, behaviour from data (priorities, weights, conditions, sequences, events), the experimental bosses
// loaded from docs/boss-examples/ with no code of their own, export and reload, bad definitions refused safely, official
// bosses protected, each boss's own state, the developer panel, and the format page up to date.
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless');
const ROOT = H.ROOT, html = process.argv[2] || path.join(ROOT, 'index.html');
const pre = [];
const pass = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) pre.push(m) };
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'boss-format.js'), '--check'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  pass(r.status === 0, 'docs/BOSS-FORMAT.md and the examples module match the game (if not: node tools/boss-format.js) ' + (r.stdout || '').trim());
  const c = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'boss-format.js'), 'check', 'docs/boss-examples/warden.json', 'docs/boss-examples/bulwark.json'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  pass(c.status === 0, 'the checker tool passes both example files'); }
const WTXT = fs.readFileSync(path.join(ROOT, 'docs', 'boss-examples', 'warden.json'), 'utf8'), BTXT = fs.readFileSync(path.join(ROOT, 'docs', 'boss-examples', 'bulwark.json'), 'utf8');
const src = fs.readFileSync(path.join(ROOT, 'src', 'js', 'miniboss', 'core.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src', 'js', 'miniboss', 'abilities.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src', 'js', 'miniboss', 'rules.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'src', 'js', 'game', 'update.js'), 'utf8');
pass(!/warden|bulwark/i.test(src), 'the game\'s boss code never mentions the experimental bosses (no boss-specific code, no hard-coded registration)');
pass(!/\beval\s*\(|new Function/.test(fs.readFileSync(path.join(ROOT, 'src', 'js', 'miniboss', 'format.js'), 'utf8')), 'the loader never runs text as code');

const errs = H.runSuite(`
const WTXT=${JSON.stringify(WTXT)},BTXT=${JSON.stringify(BTXT)};
boot();
let sd=7;const R0=Math.random,seed=n=>{sd=n};Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const fresh=(w)=>{MBG.on='off';setGM('f');mapId=0;sel=0;MPn=0;start();BRK=null;zs=[];bs=[];ep=[];toSp=0;spT=1e9;WL=[];wave=w||10;P.inv=1e9;P.hp=P.mx};
const save0=localStorage.deadyard,zt0=ZT.length,jug0=MBA.jug,jugHash=MBA.jug.hash,jugT=MBA.jug.tiers.map(D=>D.t);
// what a boss does over n seconds: the abilities it starts, in order
const watch=(z,n,each)=>{const L=[];let last=null;for(let i=0;i<n*60;i++){tick(1);if(each)each();const M=z.mbo,k=(M.st=='wind'||M.st=='act')?M.atk:null;if(k&&k!=last)L.push(k);if(M.st!='wind'&&M.st!='act'&&M.st!='rec')last=null;else if(k)last=k}return L};

// ----- official bosses are definitions; the library is shared -----
{ok(MBA.jug&&MBA.jug.def&&MBA.jug.def.format=='zombdash-boss'&&!MBA.jug.community,'the Juggernaut family is itself a boss definition, loaded through the same loader');
 ok(typeof MBCODE.jug=='undefined','… with no code of its own: abilities and rules only');
 ok(['melee','shockwave','guard','buff','reposition'].every(k=>MBAB[k]&&MBAB[k].P.length),'the ability library: '+Object.keys(MBAB).join(', '));
 const r=mbLoad(WTXT,{});ok(r.ok&&r.arch=='c:warden'&&MBA['c:warden'].community,'the experimental Warden loads from its JSON text: '+(r.errors||[]).join(' | '));
 const W=MBA['c:warden'].tiers[0],J=MBA.jug.tiers;
 ok(W.atk.jab.k=='melee'&&W.atk.cleave.k=='melee'&&J[0].atk.smash.k=='melee'&&J[1].atk.sweep.k=='melee','one melee ability serves the Juggernaut\\'s smash and sweep and the Warden\\'s jab and cleave');
 ok(W.atk.burst.k=='shockwave'&&J[2].atk.quake.k=='shockwave'&&W.atk.harden.k=='buff'&&W.atk.backstep.k=='reposition','… and one shockwave serves the Titan and the Warden; the Warden adds buff and reposition');
 ok(W.hp==240&&W.sp==78&&W.armor==.45&&W.hp!=J[0].hp,'the Warden has its own numbers (health '+W.hp+', speed '+W.sp+')');
 ok(MBA['c:warden'].tiers.length==1,'a community boss can be one form: no three tiers needed')}

// ----- several of one kind, each with its own numbers -----
{fresh(10);const W=MBA['c:warden'].tiers[0],z=mbMake(W.t,P.x+300,P.y);zs.push(z);z.spm=0;secs(1.2);const gx=mbGX(z),gy=mbGY(z);
 ok(W.atk.jab.reach==52&&W.atk.cleave.reach==88&&W.atk.jab!==W.atk.cleave,'jab and cleave are both melee with different reach (52 and 88), arc, wind-up and cooldown');
 z.mbo.fa=Math.PI;P.inv=0;P.hp=P.mx=20;P.x=gx-70;P.y=gy;mbForce(z,'use:jab');z.mbo.t=z.mbo.d;let h=P.hp;tick(2);ok(P.hp==h,'a player 70 px in front is out of the jab\\'s reach');
 P.inv=0;z.mbo.fa=Math.PI;mbForce(z,'use:cleave');z.mbo.t=z.mbo.d;h=P.hp;tick(2);ok(P.hp<h,'… and inside the cleave\\'s');
 ok(Math.abs(z.mbo.cd.cleave-W.atk.cleave.cd-W.atk.cleave.wind)<.2&&z.mbo.cd.jab<1.5,'each keeps its own cooldown (cleave '+z.mbo.cd.cleave.toFixed(1)+' s, jab '+z.mbo.cd.jab.toFixed(1)+' s)');P.inv=1e9}

// ----- behaviour from data: priorities, conditions, sequences, events, limits -----
{fresh(10);seed(11);const W=MBA['c:warden'].tiers[0],z=mbMake(W.t,P.x+160,P.y);zs.push(z);
 const a=watch(z,7);ok(a.length>=3&&a.every(k=>k=='jab'||k=='cleave'),'healthy and unhurt, it only jabs and cleaves: '+a.join(' '));
 ok(a.includes('jab')&&a.includes('cleave'),'rules of equal priority share by weight (both are used)');
 ok(!mbFxHas(z,'resist'),'no harden above half health');
 // hurt from close: it backs off (distance and recent-damage conditions)
 secs(1.5);const d0=Math.hypot(P.x-mbGX(z),P.y-mbGY(z));z.mbo.cd={};z.mbo.st='pursue';z.mbo.atk=null;const hp=z.hp;hurt(z,60,0,0);const b=watch(z,1.2);const d1=Math.hypot(P.x-mbGX(z),P.y-mbGY(z));
 ok(b[0]=='backstep'&&d1>d0+50,'hurt at close range ('+d0.toFixed(0)+' px) it backs off first ('+b[0]+'), to '+d1.toFixed(0)+' px');
 // below half health: harden then burst, once
 z.hp=z.mh*.45;z.mbo.cd={};const c=watch(z,6);const i=c.indexOf('harden');
 ok(i>=0&&c[i+1]=='burst','below half health it hardens, then bursts, in that order: '+c.join(' '));
 ok(z.mbo.ru.some(U=>U&&U.n==1)&&c.filter(k=>k=='harden').length==1,'… a sequence from one rule');
 const z2=mbMake(W.t,P.x+900,P.y);zs.push(z2);z2.spm=0;z2.hp=z2.mh*.45;for(let k=0;k<200&&!mbFxHas(z2,'resist');k++){z2.mbo.cd.jab=z2.mbo.cd.cleave=9;tick(1)}
 const h0=z2.hp;hurt(z2,10,0,0);ok(mbFxHas(z2,'resist')&&Math.abs((h0-z2.hp)-10*(1-W.armor)*W.atk.harden.v)<1e-6,'hardened, a 10 hit takes '+(h0-z2.hp).toFixed(2)+' (armour, then × '+W.atk.harden.v+')');
 zs=zs.filter(q=>q!==z2);z.hp=z.mh;z.fx=null;secs(1);z.hp=z.mh*.4;z.mbo.cd={};const e=watch(z,6);ok(!e.includes('harden'),'the rule has "maxUses": 1: it never hardens a second time ('+e.join(' ')+')');
 // an event rule: a popped weak point answers with a burst
 fresh(10);seed(5);const y=mbMake(W.t,P.x+400,P.y);zs.push(y);y.spm=0;secs(1.2);mbForce(y,'breakwp');const f=watch(y,3);ok(f[0]=='burst','popping its weak point makes it burst (an "on": "pop" rule): '+f.join(' '));
 // the weak point opens during recovery, from any side
 fresh(10);const v=mbMake(W.t,P.x+400,P.y);zs.push(v);v.spm=0;secs(1.2);const w=W.wp[0];ok(!mbWpOpen(v.mbo,w),'its weak point is shut while it chases');mbForce(v,'use:cleave');v.mbo.t=v.mbo.d;tick(12);ok(v.mbo.st=='rec'&&mbWpOpen(v.mbo,w),'… and open while it recovers from an attack (a vulnerability window set in data)');
 // invalid moves are refused by the state machine
 ok(mbGo(v,'flying')===false&&v.mbo.st=='rec','a state the boss doesn\\'t have is refused');MBLOG.length=0}

// ----- two of the same boss keep their own state; the definition is never changed by a fight -----
{fresh(10);seed(3);const W=MBA['c:warden'].tiers[0],snap=JSON.stringify(mbfExt(W));const a=mbMake(W.t,P.x+150,P.y-40),b=mbMake(W.t,P.x-150,P.y+40);zs.push(a,b);secs(1.2);
 a.hp=a.mh*.4;for(let k=0;k<300&&!mbFxHas(a,'resist');k++)tick(1);
 ok(mbFxHas(a,'resist')&&!mbFxHas(b,'resist'),'of two Wardens, only the hurt one hardens');
 ok(a.mbo.cd!==b.mbo.cd&&a.mbo.ru!==b.mbo.ru&&a.mbo.wp!==b.mbo.wp&&a.mbo.D===b.mbo.D,'each has its own cooldowns, rule counts and weak points; they share one definition');
 ok(a.mbo.cd.harden>0&&!(b.mbo.cd.harden>0),'… cooldowns run apart');secs(4);
 ok(JSON.stringify(mbfExt(W))==snap,'a fight changes nothing in the definition')}

// ----- export, load again: the same boss -----
{const W=MBA['c:warden'];const txt=mbExportText('c:warden',{id:'warden-two'});const r=mbLoad(txt,{});
 ok(r.ok&&MBA['c:warden-two'],'the Warden exports to text and loads back as a second boss');
 ok(JSON.stringify(mbfExt(W.tiers[0]))==JSON.stringify(mbfExt(MBA['c:warden-two'].tiers[0])),'every number, ability and rule is the same');
 const run=t=>{fresh(10);seed(21);const z=mbMake(t,P.x+200,P.y);zs.push(z);let T=0,ang=0,last='',ev=[];const i0=inp;
  inp=function(p){const gx=mbGX(z),gy=mbGY(z);ang+=1/60*.9;const tx=gx+Math.cos(ang)*60,ty=gy+Math.sin(ang)*60;p.a=Math.atan2(z.y-p.y,z.x-p.x);const d=Math.hypot(tx-p.x,ty-p.y);return{mx:d>4?(tx-p.x)/d*50:0,my:d>4?(ty-p.y)/d*50:0,fire:false}};z.hp=z.mh=1600;let fr=0;
  while(T<25){P.inv=9;if(++fr%6==0){const a=Math.atan2(z.y-P.y,z.x-P.x);hurt(z,7,Math.cos(a)*100,Math.sin(a)*100)}tick(1);T+=1/60;const M=z.mbo,k=M.st+(M.atk?':'+M.atk:'');if(k!=last){ev.push(T.toFixed(2)+' '+k);last=k}}
  inp=i0;return ev.join('|')+' hp '+z.hp.toFixed(3)};
 const t1=run(W.tiers[0].t),t2=run(MBA['c:warden-two'].tiers[0].t);
 if(t1!=t2){const A1=t1.split('|'),A2=t2.split('|');let i=0;while(i<A1.length&&A1[i]==A2[i])i++;console.log('DIVERGE at '+i+': '+A1.slice(Math.max(0,i-2),i+3).join(' | ')+'  VS  '+A2.slice(Math.max(0,i-2),i+3).join(' | '))}
 ok(t1==t2&&t1.split('|').length>12,'in the same seeded 25 s fight (a circling player, steady damage) both do exactly the same ('+t1.split('|').length+' state changes at the same moments, the same health left)');
 ok(/stagger/.test(t1)&&/harden|burst|backstep/.test(t1),'… a fight with staggers and conditional abilities in it');
 // the official family: out and in again
 const jt=mbExportText('jug'),jc=mbCheck(jt);ok(jc.ok&&jc.hash==jugHash&&jc.tiers.length==3,'the Juggernaut family exports to a definition that checks clean and has the same content fingerprint');
 ok(jc.def.base&&jc.def.tiers.length==3&&jc.def.base.abilities.smash.kind=='melee'&&jc.def.base.abilities.quake.kind=='shockwave'&&jc.def.tiers[0].featuresOff.join()=='sweep,quake,cutoff,fissure'&&!jc.def.tiers[2].featuresOff,'the export keeps what the tiers share in "base"');
 // tiers
 const rb=mbLoad(BTXT,{});ok(rb.ok&&rb.tiers.length==2,'the Bulwark (two tiers, written from the format page) loads: '+(rb.errors||[]).join(' | '));
 const B=MBA['c:bulwark'].tiers;ok(B[0].atk.slam.dmg==2&&B[1].atk.slam.dmg==3&&B[1].atk.slam.reach==70&&B[1].atk.quake.rad==240&&B[0].atk.quake.rad==200,'a tier changes single numbers of a base ability');
 const m0=B[0].ai.find(R=>R.id=='mend'),m1=B[1].ai.find(R=>R.id=='mend');ok(m0.use.length==1&&m0.max==2&&m1.use.join()=='mend,shield'&&m1.max==3&&B[1].ai.length==B[0].ai.length,'… and replaces a base rule by its id');
 ok(B[0].noStg&&!B[0].states.includes('stagger'),'it has no stagger section, so it can\\'t be staggered');
 fresh(10);const zb=mbMake(B[0].t,P.x+300,P.y);zs.push(zb);zb.hp=zb.mh=1e6;secs(1.2);for(let k=0;k<40;k++)hurt(zb,50,0,0);tick(2);ok(zb.mbo.st!='stagger'&&zb.mbo.stg==0&&mbForce(zb,'kneel')===false,'… however much it is shot');MBLOG.length=0;
 const bt=mbExportText('c:bulwark',{id:'bulwark-two'}),rb2=mbLoad(bt,{});ok(rb2.ok&&[0,1].every(i=>JSON.stringify(mbfExt(B[i]))==JSON.stringify(mbfExt(MBA['c:bulwark-two'].tiers[i]))),'a tiered boss survives export and reload too');
 // kept on the device, apart from the save
 const sv1=localStorage.deadyard;ok(mbStoreSave()&&typeof localStorage[MBF.key]=='string'&&localStorage.deadyard===sv1&&!String(sv1).includes('warden'),'community bosses are stored under their own key; the save is untouched');
 const man=JSON.stringify(mbManifest().filter(m=>m.community));for(const a of mbCommunity())mbUnload(a);ok(!mbCommunity().length&&!MBA['c:warden'],'they unload');
 const back=mbStoreLoad();ok(back.length==4&&back.every(x=>x.ok)&&JSON.stringify(mbManifest().filter(m=>m.community))==man&&localStorage.deadyard===sv1,'… and come back from storage with the same content fingerprints; the save never changed');
 ok(mbManifest().find(m=>m.id=='jug').hash==mbCheck(mbExportText('jug')).hash,'the manifest lists every boss with its fingerprint (for a later online game to compare)')}

// ----- bad definitions are refused, in plain words, and change nothing -----
{const sv2=localStorage.deadyard;const base=()=>JSON.parse(WTXT),keys=()=>Object.keys(MBA).sort().join(),k0=keys(),z0=ZT.length;let n=0,cnt=0,bad=[];
 const no=(lab,make,want)=>{cnt++;let r,threw='';try{let d=typeof make=='function'?make(base()):make;if(d&&typeof d=='object')d.id='x'+(n++)+'-test';r=mbLoad(d,{})}catch(e){threw=e.message}
  const msg=r?(r.errors||[]).join(' | '):threw;if(threw||!r||r.ok||!msg.includes(want)||keys()!=k0||ZT.length!=z0)bad.push(lab+' → '+(threw?'THREW '+threw:r&&r.ok?'ACCEPTED':msg.slice(0,90)))};
 no('not JSON','{oops',"not valid JSON");
 no('another format',d=>{d.format='zombdash-map';return d},'not a boss definition');
 no('a newer version',d=>{d.version=2;return d},'newer version');
 no('no version',d=>{delete d.version;return d},'whole number');
 no('a list',[1,2],'one { … } object');
 no('no base',d=>{delete d.base;return d},'needs a "base"');
 no('bad name',d=>{d.name='<img src=x onerror=1>';return d},'name:');
 no('unknown ability',d=>{d.base.abilities.jab.kind='flamethrower';return d},'not an ability the game has');
 no('rule without its ability',d=>{d.base.behavior[3].use='slam';return d},'no ability called');
 no('unknown condition',d=>{d.base.behavior[3].when.moonPhase={lt:1};return d},'not a condition the game has');
 no('unknown event',d=>{d.base.behavior[5].on='midnight';return d},'not one of');
 no('number too big',d=>{d.base.health=1e9;return d},'outside');
 no('number as text',d=>{d.base.speed='78';return d},'must be a number');
 no('NaN-like',d=>{d.base.abilities.jab.reach=null;d.base.abilities.jab.damage=-3;return d},'outside');
 no('13 abilities',d=>{for(let i=0;i<13;i++)d.base.abilities['x'+i]={kind:'melee',windup:.5};return d},'too many');
 no('25 rules',d=>{for(let i=0;i<25;i++)d.base.behavior.push({use:'jab'});return d},'too many');
 no('6 tiers',d=>{d.tiers=[{},{},{},{},{},{}];return d},'too many');
 no('5 in a row',d=>{d.base.behavior[0].use=['jab','jab','jab','jab','jab'];return d},'1 to 4');
 no('code in a field name',d=>{d.base.abilities.jab.onHit='x';return d},"can't carry code");
 no('a script',d=>{d.script='x';return d},"can't carry code");
 no('an art file',d=>{d.base.art.atlas='warden';return d},"can't come with a definition");
 no('a link',d=>{d.base.voice='https://example.com/a.mp3';return d},'looks like a link');
 no('a file path',d=>{d.base.hitColor='../../save.json';return d},'looks like a link');
 no('code as text',d=>{d.base.abilities.jab.group='x=>fetch(1)';return d},'looks like a link');
 no('__proto__',WTXT.replace('"scrap"','"__proto__":{"polluted":1},"scrap"'),'not allowed');
 no('no warning before a hit',d=>{d.base.abilities.jab.windup=0;return d},'wind-up of at least');
 no('repeats too fast',d=>{Object.assign(d.base.abilities.backstep,{windup:0,recovery:0,cooldown:0});return d},'too fast');
 no('weak point in a state that is not one',d=>{d.base.weakPoints[0].openIn=['flying'];return d},'not a state');
 no('weak point needs stagger',d=>{delete d.base.stagger;d.base.weakPoints[0].openIn=['stagger'];return d},'needs a "stagger" section');
 no('unknown sound',d=>{d.base.voice='kaboomzz';return d},'not a sound');
 no('unknown look',d=>{d.base.art.body='dragon';return d},'not one of');
 no('bad colour',d=>{d.base.art.tint='url(x)';return d},'not a colour');
 no('two rules with one id',d=>{d.base.behavior[1].id='jab';return d},'two rules');
 no('buff too strong',d=>{d.base.abilities.harden.value=2;return d},'the value must be');
 no('needs something the game lacks',d=>{d.requires=['ability:laser'];return d},"doesn't have");
 no('too big',WTXT.replace('"note": "','"note": "'+'x'.repeat(70000)),'too big');
 no('reach rule on an ability without reach',d=>{d.base.behavior[1].when={withinReach:1};return d},'no reach');
 ok(!bad.length,cnt+' kinds of bad definition are each refused with a clear reason, nothing loaded, nothing thrown'+(bad.length?': '+bad.join(' ;; '):''));
 ok(({}).polluted===undefined&&typeof PWNED=='undefined'&&localStorage.deadyard===sv2,'nothing in a refused file ran or leaked, and the save is as it was');
 let r=mbLoad(Object.assign(base(),{id:'odd-one',favouriteColour:'blue',base:Object.assign(base().base,{wings:2})}),{});ok(r.ok&&r.warnings.length==2&&MBA['c:odd-one'].tiers[0].wings===undefined,'a field the game doesn\\'t know is ignored with a note, and never copied in: '+r.warnings.join(' | '));mbUnload('c:odd-one');
 r=mbLoad({format:'zombdash-boss',version:1,id:'tiny-one',name:'Tiny',base:{health:300,abilities:{smash:{kind:'melee',reach:70,damage:2,windup:.8,hack(){PWNED=1}}},behavior:[{use:'smash',when:{withinReach:.9}}]}},{});
 ok(r.ok&&typeof MBA['c:tiny-one'].tiers[0].atk.smash.hack=='undefined','the smallest boss from the format page loads; a function slipped into an object is dropped');
 fresh(10);const z=mbMake(MBA['c:tiny-one'].tiers[0].t,P.x+120,P.y);zs.push(z);const a=watch(z,6);ok(a.includes('smash')&&!ERRS.length,'… and fights with defaults for everything else');mbUnload('c:tiny-one');
}

// ----- official bosses are protected; community bosses stay out of the real game -----
{const d=JSON.parse(WTXT);d.id='jug';d.name='Fake Juggernaut';const r=mbLoad(d,{});
 ok(r.ok&&r.arch=='c:jug'&&MBA.jug===jug0&&MBA.jug.hash==jugHash&&MBA.jug.tiers.map(D=>D.t).join()==jugT.join()&&ZT[jugT[0]].n=='Juggernaut','a file calling itself "jug" is kept apart as a community boss; the official Juggernaut is exactly as it was');
 ok(r.warnings.some(w=>/official/.test(w)),'… with a note saying so');
 ok(mbUnload('jug')===false&&MBA.jug===jug0,'an official boss can\\'t be unloaded');ok(mbUnload('c:jug')&&!MBA['c:jug'],'the community one can');
 ok(!mbLoad(MBJUG,{official:1}).ok&&MBA.jug===jug0,'an official boss can\\'t be loaded over');
 ok(!mbLoad(WTXT,{}).ok,'a second boss with the id of a loaded one is refused …');
 fresh(10);const t=MBA['c:warden'].tiers[0].t,z=mbMake(t,P.x+200,P.y);zs.push(z);const d2=JSON.parse(WTXT);d2.base.health=999;const r2=mbLoad(d2,{replace:true});
 ok(r2.ok&&MBA['c:warden'].tiers[0].hp==999&&MBA['c:warden'].tiers[0].t==t&&!zs.includes(z),'… unless loaded as a replacement: same type number, the old ones leave the field');mbLoad(WTXT,{replace:true});
 MBG.pool['c:warden']=50;let deal=new Set();for(let w=10;w<=400;w+=10)deal.add(mbDealArch(w));delete MBG.pool['c:warden'];
 ok(deal.size>=1&&[...deal].every(a=>MBA[a]&&!MBA[a].community)&&!Object.keys(MBG.pool).some(k=>k.slice(0,2)=='c:'),'boss waves only ever deal official bosses ('+[...deal].join(', ')+')');
 fresh(9);MBG.on='on';nextWave();tick(1);ok(MBX&&!MBA[MBX.a].community&&zs.some(q=>q.mbo)&&zs.filter(q=>q.mbo).every(q=>!MBA[q.mbo.a].community),'with the switch on, wave 10 still brings an official boss ('+MBA[MBX.a].n+')');MBG.on='off';
 balInit();ok(!BALR.some(e=>/warden|bulwark|c:/.test(e.id))&&BALR.some(e=>e.id=='Mjug0absmashreach'),'Game Balance (and its codes) holds official bosses only');
 let n=0,last;for(let i=0;i<20;i++){const x=JSON.parse(WTXT);x.id='many-'+i;last=mbLoad(x,{});if(last.ok)n++}
 ok(mbCommunity().length==MBF.maxCommunity&&!last.ok&&/remove one/.test(last.errors[0]),'at most '+MBF.maxCommunity+' community bosses at once ('+n+' more were let in)');
 for(const a of mbCommunity())if(/many-/.test(a))mbUnload(a);const zt=ZT.length;const x=JSON.parse(WTXT);x.id='many-0';mbLoad(x,{});ok(ZT.length==zt,'a boss loaded again reuses its place: the type table doesn\\'t grow');mbUnload('c:many-0');
 ok(!String(localStorage.deadyard).includes('many-')&&!String(localStorage.deadyard).includes('zombdash-boss'),'none of it is written into the save')}

// ----- with several players -----
{LBY={s:[{ci:0,ac:S.ac,inp:'km',v:0,rdy:1},{ci:3,ac:'G',inp:0,v:0,rdy:1},{ci:1,ac:'G',inp:1,v:0,rdy:1},{ci:2,ac:'G',inp:2,v:0,rdy:1}]};mapId=0;startMP();BRK=null;zs=[];toSp=0;spT=1e9;WL=[];for(const p of PL)p.inv=1e9;
 const W=MBA['c:warden'].tiers[0],z=mbMake(W.t,PL[0].x+300,PL[0].y);zs.push(z);z.spm=0;secs(1.2);const gx=mbGX(z),gy=mbGY(z);
 ok(Math.abs(z.mh-W.hp*MBG.pl[3])<1e-6,'4 players: a community boss scales like any other (health × '+MBG.pl[3]+')');
 PL[0].x=gx+900;PL[3].x=gx+950;PL[1].x=gx-40;PL[1].y=gy-8;PL[2].x=gx-40;PL[2].y=gy+8;z.mbo.fa=Math.PI;z.mbo.cd={};z.mbo.st='pursue';z.mbo.tt=0;const a=watch(z,1.5);
 ok(a[0]=='cleave','two survivors in jab reach: the "playersNear" rule (priority 40) picks the cleave over the jab ('+a.join(' ')+')');
 MPn=0;PL=[PL[0]];P=PL[0]}

// ----- the developer panel: only in the developer's Test Room -----
{S.dev=0;fresh(10);TRMB.open=0;const n=zs.length;trmbKeys({key:'m'});trmbKeys({key:'n'});trmbDo('def','ex:warden');ok(zs.length==n&&!TRMB.open,'in a normal game the panel\\'s keys and actions do nothing');
 trStart({ws:1,ci:0});ok(TRX&&TRX.ws,'the Workshop\\'s test area (open to every player) starts');zs=[];trmbKeys({key:'m'});trmbKeys({key:'n'});trmbDo('spawn');ok(!zs.some(z=>z.mbo)&&!TRMB.open,'… and the mini-boss panel stays shut there');
 S.dev=1;trmbKeys({key:'m'});trmbDo('spawn');ok(!zs.some(z=>z.mbo),'… even with test mode on');trEnd();
 S.dev=1;trStart();ok(TRX&&!TRX.ws,'the developer\\'s Test Room');for(const a of mbCommunity())mbUnload(a);mbStoreSave();zs=[];
 trmbKeys({key:'n'});ok(TRMB.open,'N opens the panel');let e='';try{for(const t of ['spawn','ab','def']){trmbDo('tab',t);trmbDraw()}}catch(x){e=x.stack}ok(!e,'its three pages draw '+e.slice(0,200));
 trmbDo('def','ex:warden');ok(MBA['c:warden']&&TRMB.a=='c:warden'&&/^OK/.test(TRMB.msg[0]),'DEFINITION → example: warden loads it and picks it: '+TRMB.msg[0]);
 trmbDo('spawn');const z=zs.find(q=>q.mbo&&q.mbo.a=='c:warden');ok(!!z,'SPAWN puts a Warden in the room');z.spm=0;secs(1.2);
 trmbDo('use','burst');ok(z.mbo.atk=='burst'&&(z.mbo.st=='wind'||z.mbo.st=='act'),'ABILITIES → TEST burst makes it use that one ability');
 const r0=MBA['c:warden'].tiers[0].atk.jab.reach;trmbDo('ab','jab|reach|1');trmbDo('ab','jab|reach|1');ok(MBA['c:warden'].tiers[0].atk.jab.reach==r0+2,'+ changes one number of one ability ('+r0+' → '+(r0+2)+')');
 for(let i=0;i<400;i++)trmbDo('ab','jab|reach|1');ok(MBA['c:warden'].tiers[0].atk.jab.reach==320,'… never past its limit (320)');trmbDo('ab','jab|wind|-1');for(let i=0;i<20;i++)trmbDo('ab','jab|wind|-1');ok(MBA['c:warden'].tiers[0].atk.jab.wind>=MBWARN,'… and never to a hit without warning');
 ok(/jab: jab/.test(trmbRuleText(MBA['c:warden'].tiers[0].ai.find(R=>R.id=='jab')))&&/lastStand: harden → burst · when health < 0.5/.test(trmbRuleText(MBA['c:warden'].tiers[0].ai.find(R=>R.id=='lastStand'))),'the rules read in plain words: '+trmbRuleText(MBA['c:warden'].tiers[0].ai.find(R=>R.id=='lastStand')));
 trmbDo('def','export');const ex=JSON.parse(TRMB.txt);ok(ex.format=='zombdash-boss'&&ex.base.abilities.jab.reach==320,'EXPORT writes the boss as it is now, changes included');
 trmbDo('def','dup');ok(MBA['c:warden-copy']&&TRMB.a=='c:warden-copy'&&MBA['c:warden-copy'].tiers[0].atk.jab.reach==320,'DUPLICATE AS A COPY makes a second community boss to experiment on');
 trmbDo('var','jug:2');trmbDo('def','dup');ok(MBA['c:jug-copy']&&MBA['c:jug-copy'].community&&MBA['c:jug-copy'].tiers.length==3&&MBA.jug===jug0,'… an official boss too: the copy is a community boss, the official one is not touched');
 TRMB.txt='{"format":"zombdash-boss","version":1,"id":"bad","name":"Bad","base":{"abilities":{"a":{"kind":"laser"}}}}';trmbDo('def','check');ok(/^✗/.test(TRMB.msg[0])&&/not an ability/.test(TRMB.msg[0]),'CHECK lists what is wrong: '+TRMB.msg[0]);
 trmbDo('def','load');ok(!MBA['c:bad'],'… and LOAD refuses it');
 ok(JSON.parse(localStorage[MBF.key]).list.length==3,'loaded bosses are remembered on this device');
 trmbDo('var','c:warden-copy:0');trmbDo('def','remove');ok(!MBA['c:warden-copy']&&JSON.parse(localStorage[MBF.key]).list.length==2,'REMOVE takes one out');
 trEnd();ok(!TRX,'leaving the room');for(const a of mbCommunity())mbUnload(a);mbStoreSave();S.dev=0}

ok(ZT.slice(0,zt0).every((T,i)=>T===ZT[i])&&MBA.jug===jug0&&jugT.every((t,i)=>ZT[t]===jug0.tiers[i]),'after all of it the official types are the same objects in the same places');
ok(!MBLOG.length,'the framework logged no problems '+MBLOG.join(' | '));
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
Math.random=R0;
`, { html });
console.log('TOTAL fails', pre.length + errs.length);
