// The Spawning Lab (dev/spawn-lab.js): a lab run at any level and wave with its own systems, the save put back after,
// records only in a copy, seeds, the next boss's archetype and tier, a team size to scale for, the expected gun,
// F4 / F6 / F7, combat diagnostics, presets for the new Game Balance tabs, the page.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.dev=1;
let sd=41;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const D0=JSON.parse(JSON.stringify(DYNDEV)),reset=()=>{Object.assign(DYNDEV,JSON.parse(JSON.stringify(D0)));if(DYNLAB)labEnd()};
const lab=o=>{reset();Object.assign(DYNDEV,o||{});labStart()};
const untilBoss=()=>{let k=0;while(MBX&&!MBX.bz.length&&k++<1500){P.inv=9;P.hp=P.mx;tick(1)}return MBX&&MBX.bz[0]};

// ----- starting a lab run -----
{DYN.on='legacy';lab({mode:'c',level:5,wave:12});ok(GMD=='c'&&dsLevel()==5&&wave==12&&mode=='play','campaign level 5, wave 12');
 ok(DYNV&&DYN.on=='legacy','V2 for this run only (Game Balance still says legacy)');const g=WP[P.cur].n;ok(g==dsWpExpect(5,12).gun,'the players hold the expected gun ('+g+')');
 lab({mode:'f',wave:31,sys:'legacy'});ok(GMD=='f'&&wave==31&&!DYNV,'free play wave 31, legacy spawning');reset()}

// ----- nothing lasting -----
{const best=S.best,mp=S.mp,mbu=JSON.stringify(S.ac.mbu||null);lab({mode:'f',wave:95});ok(S.best>=95,'the run raised the best wave while it lasted');menu();ok(S.best==best&&S.mp==mp&&!DYNLAB,'back at the menu: the save is as it was (best wave '+S.best+')');
 S.ac.mbu={v:1,seed:2,c:{i:{},s:{}}};const c0=JSON.stringify(S.ac.mbu);lab({mode:'c',level:1,wave:10,rec:'record'});ok(dsMbRec()!==S.ac.mbu.c,'the campaign records are used as a copy');
 const z=untilBoss();if(z){for(const q of MBX.bz)q.hp=0;for(let i=0;i<3;i++)tick(1)}ok(Object.keys(dsMbRec().i).length==1,'beating the boss introduces it in the copy');modes();ok(JSON.stringify(S.ac.mbu)==c0,'… never in the account');
 lab({mode:'f',wave:90,keep:1});const b2=S.best;menu();ok(S.best==b2&&b2>=90,'keep progress: the run\\'s progress stays');S.best=best;sv();reset()}

// ----- seeds, boss choice, team size, the expected gun -----
{lab({mode:'f',wave:14,seed:77});const a=JSON.stringify([DYNS,DYNW&&DYNW.set,DYNEL.cur&&DYNEL.cur.list.map(e=>e.a)]);lab({mode:'f',wave:14,seed:77});const b=JSON.stringify([DYNS,DYNW&&DYNW.set,DYNEL.cur&&DYNEL.cur.list.map(e=>e.a)]);
 lab({mode:'f',wave:14,seed:78});const c=JSON.stringify([DYNS,DYNW&&DYNW.set]);ok(a==b&&a!=c,'a seed plans the same waves again; another seed differently');menu();
 lab({mode:'f',wave:10,arch:'bsk',tier:2});const fz=untilBoss();ok(MBX&&MBX.a=='bsk'&&MBX.i==1&&fz&&fz.t==MBA.bsk.tiers[1].t,'boss waves bring the chosen archetype and tier (a Frenzy came)');
 lab({mode:'f',wave:14,team:4});MPn=0;ok(dsPlayers()==4&&dsCo('ech')==DYNCO.ech[3],'scaled as if four played (co-op controls)');const n4=zWaveCount(14);DYNDEV.team=0;const n1=zWaveCount(14);DYNDEV.team=4;ok(n4>n1*2.5,'… zombie counts too ('+n1+' → '+n4+')');
 ok(mbScale({a:'jug',i:2},{wave:20,role:'dedicated'}).ctx.players==4&&MPn==0,'… and boss health, without changing the real team');
 lab({mode:'c',level:2,wave:9,gun:'Laser'});ok(dsWpExpect(2,10).gun=='Laser'&&near(dsBossK({level:2,wave:10}).power,1,1e-9)&&WP[P.cur].n=='Laser','bosses expect the chosen gun, and the players hold it');reset()}

// ----- keys: F4 an elite now, F6 end the wave, F7 the next boss wave -----
{lab({mode:'f',wave:3,earch:'harpy',etier:2});ok(labElite()&&DYNEL.cur.list.some(e=>e.a=='harpy'&&e.i==1),'F4: an elite of the chosen archetype and tier');let k=0,el=null;while(!el&&k++<400){P.inv=9;P.hp=P.mx;tick(1);el=zs.find(z=>z.mbo&&z.mbo.role=='elite')}ok(el&&el.mbo.a=='harpy','… it comes after its warning');
 ok(labSkip()&&!zs.length&&toSp==0,'F6: the wave ends now');tick(1);ok(BRK||mode!='play'||wave==3,'… and the break starts');
 lab({mode:'f',wave:13});ok(labBoss()&&wave==20&&zBossW(wave),'F7: straight to the next boss wave (20)');reset()}

// ----- combat diagnostics -----
{lab({mode:'f',wave:10,arch:'charger',tier:1});const z=untilBoss();inp=function(p){if(!z||z.hp<=0)return{mx:0,my:0,fire:false};p.a=Math.atan2(z.y-p.y,z.x-p.x);return{mx:0,my:0,fire:true}};
 if(z){z.x=P.x+160;z.y=P.y}let k=0;while(z&&z.hp>0&&k++<60*90){P.inv=9;P.hp=P.mx;for(const t in P.am)P.am[t]=999;tick(1)}for(let i=0;i<3;i++)tick(1);const E=DYNDG.enc.find(e=>e.n==ZT[z.t].n);
 ok(E&&E.killed&&E.end-E.t0>0,'a boss: killed in '+(E&&(E.end-E.t0).toFixed(1))+' s');ok(E&&E.dmg>0&&E.theo>=E.dmg*.3&&E.shots>0,'damage taken '+(E&&Math.round(E.dmg))+' against '+(E&&Math.round(E.theo))+' the guns could have dealt; '+(E&&E.shots)+' shots');
 const W=DYNDG.waves.find(w=>w.w==10);ok(W&&W.kind=='boss'&&W.peak>=1&&Object.keys(W.c).length>=1,'the wave: kind, what came, most alive');
 lab({mode:'f',wave:10,arch:'burrow',tier:1});const b=untilBoss();let j=0;while(b&&j++<60*25){P.inv=9;P.hp=P.mx;tick(1)}const B=DYNDG.enc.find(e=>e.n==ZT[b.t].n);ok(B&&B.lock>0,'time a boss could not be hit (the Burrower underground: '+(B&&B.lock.toFixed(1))+' s)');
 const t=dgReport();ok(/Free play/.test(t)&&/W10 boss/.test(t)&&/could not be hit/.test(t)&&/shots/.test(t),'the report has the run, its waves and its bosses');menu();ok(DYNDGL&&DYNDGL.enc.length,'the last run stays for the lab page');reset()}

// ----- presets and the page -----
{ok(['dyn','dynmb','dynel','dynfp'].every(t=>balPresets(t).length>=2),'presets for the four new Game Balance tabs');
 ok(BALPRE.dynel[1].v.Dep12==Math.round(DYNEL.p[11]/2),'… e.g. fewer elites: every chance halved');
 labOpen();ok(UIS=='lab'&&ui.innerHTML.includes('SPAWNING LAB')&&ui.innerHTML.includes('START RUN')&&ui.innerHTML.includes('F4 an elite now'),'the Spawning Lab page');S.dev=0}
`, { html });
process.exit(errs.length ? 1 : 0);
