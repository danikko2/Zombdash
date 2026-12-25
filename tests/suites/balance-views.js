// Game Balance, step 2 (dev/balance-views.js): tabs inside the giant tabs, picks, grouped big sections, My settings.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
{S.dev=1;S.bal={};S.balv=null;balApply();balInit();BALV.all=0;BALV.q='';BALV.f=0;const body=()=>balBody(''),rows=h=>(h.match(/id=bal\\d+/g)||[]).length;
 const n0=BALR.length,keys=BALR.map(e=>e.k).join(',');
 // every setting of each viewed tab belongs to exactly one inner tab
 for(const t of Object.keys(BALVW)){const L=balViewTabs(t),all=BALR.filter(e=>e.g==t).length,sum=L.reduce((n,T)=>n+T.secs.reduce((m,s)=>m+s.rows.length,0),0);ok(sum==all&&L.length>1,balTabName(t)+': '+L.length+' inner tabs hold all its '+all+' settings')}
 {const L=balViewTabs('mb').map(T=>T.name);ok(L[0]=='Shared'&&L.length==11&&['Juggernaut','Crusher','Charger','Artillery Mutation','Wall Crawler','Broodmother','Overlord','Harpy','Burrower','Berserker'].every(a=>L.includes(a)),'Mini-bosses: Shared and a tab per archetype ('+L.join(', ')+')');
  ok(balViewTabs('mb').slice(1).every(T=>T.picks.length==3&&/^Tier 1 · /.test(T.picks[0])&&T.secs.some(s=>/^Encounter/.test(s.sub))),'each archetype has its three tiers and its encounter');
  ok(!balViewTabs('mb')[0].secs.some(s=>/tier \\d\\)$/.test(s.sub)),'Shared holds no single boss')}
 ok(balViewTabs('mba').length==10&&balViewTabs('mba').every(T=>T.picks.length==3),'Boss abilities: a tab per archetype, three tiers each');
 ok(balViewTabs('dynel')[0].name=='Shared'&&balViewTabs('dynel').length==11,'Elites: Shared and a tab per archetype');
 {const L=balViewTabs('death');ok(L.map(T=>T.name).join()=='General,Weapon impacts,Zombie types'&&L[1].picks.length==10&&L[2].picks.length==4,'Deaths: General, Weapon impacts (6 and the four secret guns), Zombie types (4)')}
 // Mini-bosses on screen
 balOpen('mb');let h=body();ok(/balVTab\\(0\\)/.test(h)&&/>Juggernaut</.test(h)&&/Sheet art/.test(h)&&!/Tier 1/.test(h)&&rows(h)==0,'Mini-bosses opens on Shared, folded, with the archetype tabs above');
 const ji=balViewTabs('mb').findIndex(T=>T.name=='Juggernaut');balVTab(ji);h=body();
 ok(S.balv.vt.mb=='Juggernaut'&&/Tier 1 · Juggernaut/.test(h)&&/Tier 2 · Behemoth/.test(h)&&/Tier 3 · Titan/.test(h)&&/Encounter \\(the whole Juggernaut family\\)/.test(h),'the Juggernaut tab: its three tiers to pick from and the family encounter');
 ok(/>Basics</.test(h.replace(/▸ /g,''))||/Basics/.test(h),'its settings are in groups');ok(/>Abilities</.test(h)&&/Rules: when it uses each ability/.test(h)&&/Ability "smash" \\(Melee swing\\)/.test(h)&&/Stagger/.test(h),'Basics, then groups, then Abilities and Rules');
 ok(rows(h)==0&&BALBK.length>20&&BALBK.reduce((n,b)=>n+b.rows.length,0)==10+BALR.filter(e=>e.g=='mb'&&/^Juggernaut \\(/.test(e.sub)).length,'folded: '+BALBK.length+' groups hold the tier\\'s settings and the encounter, none built yet');
 ok(!BALBK.some(b=>/Behemoth|Titan/.test(String(b.s.sub))),'only the picked tier is on screen');
 const si=BALBK.findIndex(b=>b.name=='Stagger');balVTog(si);h=body();ok(rows(h)==BALBK[si].rows.length&&/Size of the meter/.test(h)&&!/Stagger: size of the meter/.test(h),'opening Stagger builds its rows, their names without the repeated first part');
 ok(BALBK[si].rows.some(e=>/^Kneeling/.test(e.lab)),'single settings stay with the group above them');
 balVPick(1);h=body();ok(S.balv.vp.mb==1&&BALBK.some(b=>/Behemoth/.test(String(b.s.sub)))&&!BALBK.some(b=>/^Juggernaut \\(/.test(String(b.s.sub))),'picking Tier 2 shows the Behemoth');
 balVTab(balViewTabs('mb').findIndex(T=>T.name=='Harpy'));ok(BALBK.some(b=>/Screecher/.test(String(b.s.sub))),'the tier stays when changing archetype (Harpy tier 2: the Screecher)');
 balOpen('guns');balOpen('mb');ok(balViewAt('mb').T.name=='Harpy'&&balViewAt('mb').pi==1,'the page remembers the archetype and tier');
 // counts of changes
 const e1=BALM.Mjug0hp;balSet(BALR.indexOf(e1),e1.o[e1.f]+50);balVTab(ji);balVPick(0);h=body();ok(/Juggernaut <small>1 changed/.test(h)&&/Tier 1 · Juggernaut <small>1 changed/.test(h)&&/1 changed<\\/b>/.test(h),'a change is counted on its archetype tab, its tier and its group');
 balFoldAll(1);ok(rows(body())==BALBK.reduce((n,b)=>n+b.rows.length,0),'Open all opens every group on screen');balFoldAll(0);ok(rows(body())==0,'Fold all folds them');
 // search goes to the right inner tab
 balQ('titan neck');{const L=balFind('titan neck');ok(L.length>0&&L.every(e=>/Titan/.test(e.sub)),'search finds a tier\\'s settings (titan neck: '+L.length+')');balGo('mb',L[0]._sj);ok(BALT=='mb'&&balViewAt('mb').T.name=='Juggernaut'&&balViewAt('mb').pi==2&&BALBK.some(b=>/Titan/.test(String(b.s.sub))),'and its heading opens Mini-bosses on Juggernaut, Tier 3')}
 // the other viewed tabs
 balOpen('death');balVTab(1);balVPick(2);h=body();ok(/Impact: Rifle/.test(h)&&!/Impact: Pistol<\\/h4>/.test(h)&&rows(h)==24,'Deaths › Weapon impacts › Rifle shows that weapon\\'s 24 settings');
 balOpen('dynel');balVTab(balViewTabs('dynel').findIndex(T=>T.name=='Crusher'));h=body();ok(rows(h)==20&&/Crusher elites/.test(h),'Elites › Crusher shows its 20 settings');
 balOpen('mba');balVTab(0);balVPick(2);h=body();ok(/Titan/.test(h)&&rows(h)==14,'Boss abilities › Juggernaut › Tier 3 shows the Titan\\'s 14');
 // tests still see a whole tab
 BALV.all=1;balOpen('dynel');ok(rows(body())==BALR.filter(e=>e.g=='dynel').length&&!/balVTab/.test(body()),'(with every section open a tab is shown whole)');BALV.all=0;
 balSet(BALR.indexOf(e1),null);
 // My settings
 balOpen('cr');ok(/My settings \\(<span id=balmyn>0<\\/span>\\)/.test(ui.innerHTML),'the tab bar starts with My settings');
 balFoldAll(1);ok(/class="bfv"/.test(body())&&/☆/.test(body()),'every row has a star');balFoldAll(0);
 const f1=BALM.cE,f2=BALM.Mjug0stgmax;balFav(BALR.indexOf(f1));balFav(BALR.indexOf(f2));ok(S.balv.fav.join()=='cE,Mjug0stgmax'&&balIsFav(f1),'starring keeps a setting');
 S.balv.rec=[];const r1=BALM.cR;balSet(BALR.indexOf(r1),3);balSet(BALR.indexOf(f1),8);balSet(BALR.indexOf(r1),3.5);ok(S.balv.rec.join()=='cR,cE','changing settings lists them as recent, newest first, once each');
 balF(3);h=body();ok(/Favourites/.test(h)&&/Recently changed/.test(h)&&/Crowd ›/.test(h)&&/Mini-bosses ›/.test(h)&&rows(h)>=3&&/class="bfv on"/.test(h),'My settings lists the favourites and the recent ones under their tabs');
 ok(/class="bmy on"/.test(ui.innerHTML),'and its button is lit');balOpen('guns');ok(BALV.f==0&&BALT=='guns','choosing a tab leaves My settings');
 balFav(BALR.indexOf(f1));ok(S.balv.fav.join()=='Mjug0stgmax','tapping the star again removes it');
 for(let i=0;i<30;i++){const e=BALR.filter(x=>x.g=='cr'&&!x.opt)[i];if(e)balSet(BALR.indexOf(e),e.o[e.f]+e.st)}ok(S.balv.rec.length==BALRECN,'recent keeps the last '+BALRECN);
 S.balv.fav.push('goneKey');S.balv.rec.unshift('goneKey2');balF(3);ok(balFavs().length==1&&!/undefined/.test(body()),'a starred setting that no longer exists is skipped');balF(0);
 S.bal={};balApply();ok(BALR.length==n0&&BALR.map(e=>e.k).join(',')==keys,'no setting was added, removed or moved');
 // settings that do nothing are hidden until they matter
 {S.bal={};balApply();BALV.all=0;const L=BALR.filter(e=>e.hid),e=BALM.Mcrusher0artlgw,g=BALM.Mcrusher0artlegs,c=BALM.Mcrawler0artlgw||BALR.find(x=>x.f=='lgw'&&/Wall Crawler/.test(x.sub));ok(L.length==135&&L.filter(balHid).length==105,'105 leg settings are hidden on bosses without drawn legs ('+L.filter(balHid).length+' of '+L.length+')');
  ok(balHid(e)&&!balHid(c),'hidden on the Crusher, shown on the Wall Crawler');ok(!balFind('crusher thickness').includes(e),'search leaves them out');
  balSet(BALR.indexOf(g),4);ok(!balHid(e)&&balFind('crusher thickness').includes(e),'give the Crusher legs and they appear');
  balSet(BALR.indexOf(e),2);balSet(BALR.indexOf(g),null);ok(!balHid(e),'a changed one always shows');balSet(BALR.indexOf(e),null);ok(balHid(e),'back at its default it hides again');
  S.bal={Mcrusher0artlgw:2};balApply();ok(e.o[e.f]==2,'saved values of hidden settings still apply');S.bal={};balApply()}
 // step 3: the tab bar in groups
 {const L=balGroupsOfTabs(),flat=L.flatMap(g=>g[1]);ok(L.length==6&&flat.length==BALG.length&&new Set(flat).size==BALG.length&&BALG.every(g=>flat.includes(g[0])),'the '+BALG.length+' tabs are in 6 groups, each tab once ('+L.map(g=>g[0]+' '+g[1].length).join(', ')+')');
  S.balv=null;balOpen('guns');let u=ui.innerHTML;ok(/class=bgrp/.test(u)&&/Weapons &amp; gear|Weapons & gear/.test(u)&&/Bosses/.test(u)&&/balOpen\\('ammo'\\)/.test(u)&&!/balOpen\\('mb'\\)/.test(u),'the bar shows the groups and only the open group\\'s tabs');
  const bi=L.findIndex(g=>g[0]=='Bosses');balGroupOpen(bi);ok(BALT==L[bi][1][0]&&/balOpen\\('mb'\\)/.test(ui.innerHTML)&&!/balOpen\\('ammo'\\)/.test(ui.innerHTML),'choosing Bosses opens its first tab and shows its tabs');
  balOpen('mb');balGroupOpen(0);balGroupOpen(bi);ok(BALT=='mb','coming back to a group opens the tab last used in it');
  S.bal={cE:9};balApply();balOpen('guns');ok(/>Waves & spawning •</.test(ui.innerHTML)&&/>Bosses</.test(ui.innerHTML),'a group with changes is marked');S.bal={};balApply();
  BALG.push(['zzt','Brand new']);ok(balGroupsOfTabs().some(g=>g[0]=='Other'&&g[1].join()=='zzt'),'a tab no group names goes under Other');BALG.pop();
  BALV.all=1;balOpen('guns');ok(/balOpen\\('mb'\\)/.test(ui.innerHTML)&&!/class=bgrp/.test(ui.innerHTML),'(tests still get every tab in one row)');BALV.all=0}
 S.balv={o:{'cr|Flanking':1}};balOpen('mb');ok(rows(body())==0&&balViewAt('mb').ti==0,'a save from before step 2 opens the giant tabs at their first inner tab');
 ok(!ERRS.length,'no game errors: '+ERRS.join(' | '))}
`, { html });
console.log('TOTAL fails', errs.length);
