// The Island as a whole (maps 23 to 28 and 5): every map starts in the campaign and in Free Play, runs for a while with and without its boss, nothing breaks, nothing is left behind on the next map.
const H = require('../../tools/lib/headless'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.lm='off';const A=S.ac;A.un=[0,7];A.tut=1;S.tut=1;S.dlc=1;S.dev=1;S.dt=Object.assign(S.dt||{},{encu:1,unl:1});A.cp=CORD.length;A.bm=[0,1,2].map(()=>CORD.reduce((v,m)=>v|1<<m,0));
const IS=[23,24,25,26,27,28,5],n0=()=>ERRS.length;
ok(SEC[4].m.join()===IS.join(),'the Island in its order');
for(const m of IS)ok(MP[m]&&MP[m].n&&MPD[m]&&MPI[m]&&CLM[m]&&BIMF[m]&&bimDoc(m).name===MP[m].n,m+' '+(MP[m]||{}).n+': name, words, picture, drawing on the campaign map, map file');
for(const m of IS)for(const gm of['c','f']){const e0=n0();menu();setGM(gm);mapId=m;S.mp=m;sel=0;start();{const x=P.x,y=P.y;push(P,9);ok(mode=='play'&&Math.hypot(P.x-x,P.y-y)<3,m+' '+gm+': begins on free ground')};for(let i=0;i<12;i++){secs(1);P.hp=P.mx;P.inv=9;drawW()}
ok(n0()===e0,m+' '+gm+': twelve seconds without an error'+(n0()>e0?': '+ERRS.slice(e0).join(' | ').slice(0,300):''))}
// the bosses: straight to wave 20
for(const m of[24,25,26]){const e0=n0();menu();setGM('c');mapId=m;S.mp=m;sel=0;start();wave=19;zs=[];toSp=0;pend=0;nq=[];bossQ=-1;nextWave();ok(wave===20,m+': wave 20');for(let i=0;i<30;i++){secs(1);for(const p of PL){p.hp=p.mx;p.inv=9}drawW();if(i%6==5)encDev()}
ok(STG||zs.some(z=>z.sv!=null||z.boss)||CWIN||SCENE||FNL,m+': its boss is there');ok(n0()===e0,m+': thirty seconds of its boss without an error'+(n0()>e0?': '+ERRS.slice(e0).join(' | ').slice(0,300):''))}
// the raids: key U from place to place
for(const m of[27,28]){const e0=n0();menu();setGM('c');mapId=m;S.mp=m;sel=0;start();ok(STG&&STG.id=='raid',m+': the raid is on');for(let i=0;i<60&&mode=='play'&&!CWIN;i++){encDev();secs(1);for(const p of PL){p.hp=p.mx;p.inv=9}drawW()}
ok(n0()===e0,m+': stepped through with key U without an error'+(n0()>e0?': '+ERRS.slice(e0).join(' | ').slice(0,300):''));console.log('   '+m+': after 60 steps '+(CWIN?'won':mode+' '+(STG?STG.id:'-')))}
menu();setGM('f');mapId=0;S.mp=0;start();ok(STG===null&&!FNL&&wave>=1,'an ordinary map afterwards is ordinary');secs(3);drawW();ok(!ERRS.length,'no game errors at all: '+ERRS.length);
`, { html });
console.log('TOTAL fails', errs.length);
if (errs.length) process.exitCode = 1;
