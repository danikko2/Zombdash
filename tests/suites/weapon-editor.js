// The Weapon Editor (editor/weapon-editor.js) and the game hooks under it (weapons/weapon-custom.js, chars/guns.js CRGX,
// chars/rig.js recoil): a weapon's look read from the game and put back unchanged, numbers put on and taken off exactly,
// weapon files, weapons of your own, the library, the test area's numbers, and, in a scratch copy of the repo,
// APPLY TO THE GAME (tools/lib/weapon-publish.js, tools/dev.js, dev/weapon-publish.js) and the public build.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), ROOT = H.ROOT;
const html = process.argv[2] || path.join(ROOT, 'index.html');
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
const done = () => { console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0) };
global.__zdOk = ok;
const SB = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-weapons-'));
(async () => {
try {
  H.runSuite(`
boot();
globalThis.__zdW=(async()=>{
const ok=(c,m)=>__zdOk(c,m),J=JSON.stringify,settle=async()=>{for(let q=0;q<40;q++)await 0};
// the fake browser decodes no pictures: give the two survivors used here a sheet of their size to be drawn from
for(const id of ['dave','bill']){const j=CRDEF[id].j,px=peBuf(j.cell[0]*10,j.cell[1]*8);for(let i=0;i<px.d.length;i+=4){px.d[i]=i%251;px.d[i+1]=(i>>3)%241;px.d[i+2]=7;px.d[i+3]=i%5?255:0}CRDEF[id].px=px;CRDEF[id].pb={};CRDEF[id].pv={}}
const snapAll=()=>J([WP,MAG,RLT,AMT,FSN,FS,CRGHOLD,Object.keys(CRGX)]);
const dude=(i,fk,a)=>({ci:0,v:0,x:0,y:0,a:a||0,cur:i,mv:0,fk:fk||0,rl:0,inv:0,_cr:{dir:0,turn:0,ph:0,mv:0,idle:0,hurt:0,inv:0}});
const paint=(i,fk,a)=>{const b=pxNew(CRB,CRB),p=dude(i,fk,a);crPaint(b,crSnap(p));return b};
// ----- nothing applied: the game is as its tables say -----
ok(typeof WPED=='object'&&Object.keys(WPED).length==0&&Object.keys(CRGX).every(i=>arsIs(+i))&&Object.keys(WXORIG).length==0,'no weapon edits are applied to the game');
// ----- a weapon's numbers as data -----
{const all0=snapAll();let same=1;for(let i=0;i<WP.length;i++){const g=wxGet(i),K=wxKeep(i),w0=J(WP[i]);wxPut(i,g);if(J(WP[i])!=w0)same=0;wxBack(i,K)}
ok(same&&snapAll()==all0,'reading a weapon\\'s numbers and putting them straight back changes nothing, for all '+WP.length);
const K=wxKeep(2),g=wxGet(2);wxPut(2,{d:9.5,r:.11,p:3,mag:44,rlt:2.25,bv:700,cost:990,n:'Sawn-off',amt:Object.keys(AMI)[0],nf:1});
ok(WP[2].d==9.5&&WP[2].r==.11&&WP[2].p==3&&MAG[2]==44&&RLT[2]==2.25&&WP[2].bv==700&&WP[2].cost==990&&WP[2].n=='Sawn-off'&&WP[2].nf==1,'numbers, the name and choices are put on the weapon');
wxPut(2,{d:99999,r:-4,p:2.6,mag:'x'});ok(WP[2].d==200&&WP[2].r==.02&&WP[2].p==3&&MAG[2]==44,'each number is kept inside its range, and nonsense is ignored');
wxBack(2,K);ok(J(wxGet(2))==J(g)&&snapAll()==all0,'and taking them off puts every table back exactly');
ok(WXF.every(f=>f.length==7&&f[6].length>10)&&WXK.includes('d')&&WXK.includes('mag')&&WXK.includes('cost'),'every editable number has a range and a plain explanation');}
// ----- a weapon's look, read from the game -----
{let fits=1,ident=1,pts=1;const bad=[];
for(let i=0;i<WP.length;i++){const L=weGameLook(i);if(!L||!L.pts.p||!L.pts.t){fits=0;bad.push(i);continue}
const Hh=weHost(weSrcGame(i)),fr=Hh.doc.frames[0],L2=weLookOf(fr,Hh.doc.ext);if(!(L2&&L2.b.w==L.b.w&&L2.b.h==L.b.h&&peSame(L2.b,L.b)&&J(L2.pts)==J(L.pts)&&L2.cls==L.cls&&L2.hold==L.hold)){pts=0;bad.push('look'+i)}
// the game draws the same picture with the editor's unchanged copy worn as with its own art, standing and firing, two aims
for(const [fk,a] of [[0,0],[1,0],[0,2.3],[1,-1.2]]){const b0=paint(i,fk,a),b1=weWear(i,L2,Hh.doc.ext.st,()=>paint(i,fk,a));if(!peSame(b0,b1)){ident=0;bad.push('draw'+i+'/'+fk+'/'+a)}}}
ok(fits,'every weapon has a picture, a grip and a barrel tip to open ('+WP.length+')');
ok(pts,'a weapon opened and left alone is the same picture, points, kind and hold when it goes back '+bad.join(','));
ok(ident,'and a survivor holding that unchanged copy is drawn pixel for pixel as the game draws him '+bad.join(','));
const all0=snapAll(),a0=CRGA[3];try{weWear(3,weGameLook(1),{d:77},()=>{if(WP[3].d!=77||!CRGX[3])throw new Error('not worn');throw new Error('x')})}catch(e){ok(e.message=='x','a worn draft is really on the weapon while it is drawn')}
ok(snapAll()==all0&&CRGA[3]===a0&&!CRGX[3],'and the game\\'s own weapon is back afterwards, even when the drawing fails');}
// ----- the editor's document -----
{const Hh=weHost(weSrcGame(3)),X=Hh.we,ext=Hh.doc.ext;
ok(Hh.id=='wpn:g3'&&Hh.title==WP[3].n&&Hh.doc.frames.length==1&&Hh.doc.w>=56&&Hh.doc.h>=28&&X.slot==3,'a weapon opens as one picture on a roomy canvas');
ok(ext.pts.p&&ext.pts.t&&WXCLS.includes(ext.cls)&&WXHOLD.includes(ext.hold)&&J(ext.st)==J(wxGet(3))&&ext.box.length==4,'with its points, kind, hold and numbers as data beside it');
ok(J(Hh.anims.map(a=>a.n))==J(['Stand','Walk','Fire','Walk and fire','Reload']),'the preview plays Stand, Walk, Fire, Walk and fire, Reload');
ok(Hh.tools.length==1&&Hh.tools[0][0]=='points'&&Hh.buttons.map(b=>b[1]).join()=='gameplay,test,file','its own tool (Grip points) and buttons (GAMEPLAY, TEST IN GAME, FILE)');
const D=peDoc(Hh.doc);ok(!peDirty(D)&&!peExtChanged(D),'nothing is changed when it opens');
peBegin(D,'Move the grip',[]);D.ext.pts.p=[D.ext.pts.p[0]-2,D.ext.pts.p[1]];peEnd(D);ok(peDirty(D)&&peExtChanged(D)&&D.undo.length==1,'moving a point is a change, and one undo step');
const E={D,host:Hh,pv:{anim:0}};let P1=Hh.pose(E,0),b1=peCopy(P1.paint('mod'));peUndo(D);X.lkv='';let P0=Hh.pose(E,0),b0=peCopy(P0.paint('mod'));
ok(!peSame(b0,b1)&&peSame(b0,paint(3,0,0))&&P0.key!=P1.key,'the preview shows the moved weapon, and the game\\'s own again after undo');
ok(!peDirty(D)&&!peExtChanged(D),'undo puts the point back');
// recoil of its own
D.ext.kick=6;X.lkv='';E.pv.anim=2;const k6=peCopy(Hh.pose(E,.01).paint('mod'));D.ext.kick=0;X.lkv='';const k0=peCopy(Hh.pose(E,.01).paint('mod'));D.ext.kick=null;X.lkv='';const kd=peCopy(Hh.pose(E,.01).paint('mod'));
ok(!peSame(k6,k0)&&!peSame(k0,kd),'a weapon can have its own recoil (0 and 6 pixels both differ from the usual)');
X.aim=Math.PI/2;X.lkv='';ok(Hh.pose(E,0).key!=P0.key,'the aim turns the preview');X.ch='bill';X.p=null;ok(!!Hh.pose(E,0),'any survivor can hold it');
ok(J(WP[3])==J(WP[3])&&!CRGX[3]&&Object.keys(CRGX).every(i=>arsIs(+i)),'the preview leaves nothing on the game\\'s weapon');
// measuring
const b=peBuf(20,10);for(let x=3;x<=14;x++)for(let y=4;y<=6;y++)pePut(b,x,y,[9,9,9,255]);ok(J(weTipAuto(b))==J([15,5.5]),'the barrel tip is found just past the front of the picture, at its middle');
ok(J(weShift({p:[1,2],f:null,t:[3.5,4]},2,-1))==J({p:[3,1],f:null,t:[5.5,3]}),'points move with the picture');
ok(weKind(WP[0])=='gun'&&WP.some(w=>weKind(w)=='shot')&&WP.some(w=>weKind(w)=='beam')&&WP.every(w=>WEKN[weKind(w)]),'every weapon falls in a group (Guns, Shotguns, Energy…)');}
// ----- the gameplay page's sums -----
{const Hh=weHost(weSrcGame(2)),E={D:peDoc(Hh.doc),host:Hh},st=E.D.ext.st;st.d=4;st.p=5;st.r=.5;st.mag=10;st.rlt=5;const h=weSumHtml(E);
ok(h.includes('<b>2</b><small>shots a second')&&h.includes('<b>20</b><small>damage a shot (5 pellets)')&&h.includes('<b>40</b><small>damage a second, firing')&&h.includes('<b>20</b><small>damage a second, with reloads'),'the summary works out shots and damage a second, with and without reloads');
ok(weVal(E,'d')==4&&weVal0(E,'d')==WP[2].d,'each number knows where it started, to reset to');}
// ----- weapon files -----
{const Hh=weHost(weSrcGame(4)),E={D:peDoc(Hh.doc),host:Hh};E.D.ext.st.d=31;E.D.ext.st.n='Tester';const o=weFileData(E),t=J(o);
ok(o.format=='zombdash-weapon'&&o.version==1&&o.from==4&&o.look.w>0&&o.st.d==31,'a weapon exports as one file: picture, points, hold and numbers');
const r=weFileRead(t);ok(typeof r=='object'&&r.name=='Tester'&&r.from==4&&r.st.d==31&&J(r.look.pts.p)==J(o.look.pts.p)&&r.look.b64==o.look.b64,'and reads back the same');
ok(typeof weFileRead('nope')=='string'&&typeof weFileRead('{}')=='string'&&typeof weFileRead(J(Object.assign({},o,{format:'x'})))=='string','anything that is not a weapon file is refused');
const bad=JSON.parse(t);bad.look.b64=bad.look.b64.slice(0,40);ok(typeof weFileRead(J(bad))=='string','a damaged picture is refused');
const odd=JSON.parse(t);odd.st.d=1e9;odd.st.mag=-3;odd.name='<b>x</b>';odd.look.cls='tank';odd.st.fsn='nope';odd.from=999;const r2=weFileRead(J(odd));
ok(r2.st.d==200&&r2.st.mag==1&&r2.name=='bx/b'&&r2.look.cls=='rifle'&&r2.st.fsn==wxGet(0).fsn&&r2.from==0,'numbers out of range, odd names and unknown choices are made safe');
const np=JSON.parse(t);delete np.look.pts.t;ok(typeof weFileRead(J(np))=='string','a weapon with no barrel tip is refused');}
// ----- weapons of your own, and the library -----
{await weMineLoad();ok(WEMINE.length==0,'no weapons of your own to start with');
const L=weGameLook(1),look={w:L.b.w,h:L.b.h,b64:peB64(L.b.d),pts:L.pts,cls:L.cls,hold:L.hold,kick:null};await weMinePut({id:'w1',name:'My SMG',from:1,t:1},look,Object.assign(wxGet(1),{n:'My SMG',d:2}));WEMOK=0;await weMineLoad();
ok(WEMINE.length==1&&WEMINE[0].name=='My SMG','a weapon of your own is kept on the device');
const src=weSrcMine(WEMINE[0],await msGet('kv','wewpn:w1'));ok(src&&src.key=='wpn:mw1'&&src.slot==1&&src.st.d==2&&src.st.n=='My SMG'&&peSame(src.look.b,L.b),'it opens with its own picture and numbers, tested in the place of the weapon it came from');
const Hm=weHost(src);ok(Hm.we.orig&&Hm.kind.includes('YOUR WEAPON'),'and is marked as yours');
ok(weFreeName('My SMG')=='My SMG 2'&&weFreeName(WP[0].n)==WP[0].n+' 2'&&weFreeName('Fresh')=='Fresh','new weapons get a name no other weapon has');
WELQ='';WELC='all';ok(weLibList().length==WP.length+1,'the library lists the game\\'s weapons and yours');
WELC='mine';ok(weLibList().length==1&&weLibList()[0].go=="weOpenMine('w1')",'My weapons shows only yours');
WELC='shot';ok(weLibList().length>=2&&weLibList().every(x=>/shotgun/i.test(x.n)),'Shotguns: '+weLibList().map(x=>x.n).join(', '));
WELC='all';WELQ='laser';ok(weLibList().length==1&&weLibList()[0].n=='Laser','search finds a weapon by name');WELQ='zzqx';ok(weLibList().length==0&&weLibCards().includes('Nothing matches'),'and says when nothing matches');
WELQ='';WELC='draft';WELD=new Set(['wpn:g5']);ok(weLibList().length==1&&weLibList()[0].n==WP[5].n,'With a draft: only those you have changed');WELC='all';
await weLib();await settle();ok(UIS=='wss'&&ui.innerHTML.includes('WEAPON EDITOR · WEAPONS')&&ui.innerHTML.includes('NEW WEAPON')&&ui.innerHTML.includes('YOURS')&&(ui.innerHTML.match(/data-wzg=/g)||[]).length==WP.filter((_,i)=>arsEd(i)).length,'the library page shows every weapon');
ok(nxKey('escape')&&UIS=='wsh','Esc goes back to the Workshop');
ok(!wsEd('weapon').ph&&ui.innerHTML.includes('WEAPON EDITOR')&&!ui.innerHTML.includes('BEING BUILT'),'the Weapon Editor tile is live on the Workshop screen');
await weLibDel('w1');ok(WEMINE.length==1&&WELDEL=='w1','delete asks first');await weLibDel('w1');ok(WEMINE.length==0&&!(await msGet('kv','wewpn:w1')),'and then removes the weapon');
const kept=await weFileKeep(J(weFileData({D:peDoc(weHost(weSrcGame(0)).doc),host:weHost(weSrcGame(0))})));ok(kept.id&&WEMINE.length==1&&WEMINE[0].from==0&&WEMINE[0].name==WP[0].n+' 2','a weapon file comes in as a weapon of your own');ok((await weFileKeep('junk')).err&&WEMINE.length==1,'and a file that is not a weapon is turned away');await weMineDel(WEMINE[0].id);}
// ----- the test area with a weapon: real reloads, groups, numbers -----
{const dev0=S.dev;S.dev=0;const all0=snapAll();let backs=0;const K1=wxLookKeep(3),K2=wxKeep(3);wxPut(3,{d:12,mag:5});
trStart({ws:1,ci:0,gun:3,title:'Rifle (your draft)',stats:1,real:1,lock:1,back:()=>{backs++}});
ok(TRX&&TRX.ws.stats&&mode=='play'&&P.cur==3,'the weapon test starts with the weapon in hand');
const q=trStats();ok(q.hit==12&&q.magMax==5&&Math.abs(q.burst-12/WP[3].r)<.01&&q.sus<q.burst&&q.grp==1,'the numbers on screen: damage a hit, damage a second with and without reloads, the magazine');
ok(trKeys({key:'g',shiftKey:false})==1&&P.cur==3,'the weapon under test stays in hand (G does not swap it)');
trKeys({key:'=',shiftKey:false});trKeys({key:'=',shiftKey:false});ok(TRS.grp==3,'+ makes the group bigger');const z0=zs.length;trKeys({key:'z',shiftKey:false});ok(zs.length==z0+3,'Z then puts that many zombies down');
trKeys({key:'-',shiftKey:false});ok(TRS.grp==2,'- makes it smaller');trKeys({key:'t',shiftKey:false});ok(zs.length==0&&trStats().total==0,'T starts over: no zombies, the counters at zero');
pauseMenu();ok(ui.innerHTML.includes('TEST AREA · RIFLE (YOUR DRAFT)')&&ui.innerHTML.includes('BACK TO THE EDITOR'),'the pause menu offers BACK TO THE EDITOR');
trEnd();wxLookBack(3,K1);wxBack(3,K2);ok(!TRX&&backs==1&&snapAll()==all0,'leaving puts the game\\'s weapon back');S.dev=dev0;}
// ----- the developer's part is asked for, never assumed -----
ok(typeof weDevFile=='function'&&typeof mpOn=='function'&&!mpOn(),'APPLY TO THE GAME exists only with the developer helper (not running here)');
{const Hh=weHost(weSrcGame(2)),E={D:peDoc(Hh.doc),host:Hh};ok(weDevFile(E)==='','without the helper the FILE dialog has no developer rows');
E.D.ext.st.d=9;E.D.ext.pts.p=[E.D.ext.pts.p[0]+1,E.D.ext.pts.p[1]];const d=weDevDiff(E);ok(d.look==1&&d.st.d==9&&Object.keys(d.st).length==1&&d.lines.length==2,'what would be applied is only what changed: '+d.lines.join('; '));}
// ----- a weapon added to the game: the next number, a row in every per-weapon table, copied from its source -----
{ok(WXBASE==WP.length&&Object.keys(WXNEW).length==0&&!wxIsNew(3),'no weapon has been added to the game ('+WXBASE+' weapons, all from the tables)');
const all0=J([WP.slice(0,WXBASE),MAG.slice(0,WXBASE),RLT.slice(0,WXBASE),AMT.slice(0,WXBASE),FSN.slice(0,WXBASE),RLS.slice(0,WXBASE),MZ.slice(0,WXBASE),FS.slice(0,WXBASE),SHK.slice(0,WXBASE)]),g0=J(SHG);
ok(wxAdd(999)==-1&&WP.length==WXBASE,'a weapon can only be made from one that exists');
const i=wxAdd(2);wxLate();
ok(i==WXBASE&&WP.length==WXBASE+1&&wxIsNew(i)&&WXNEW[i].from==2,'an added weapon takes the next number');
ok(J(WP[i])==J(WP[2])&&WP[i]!==WP[2]&&MAG[i]==MAG[2]&&RLT[i]==RLT[2]&&AMT[i]==AMT[2]&&FSN[i]==FSN[2]&&RLS[i]==RLS[2]&&J(MZ[i])==J(MZ[2])&&J(FS[i])==J(FS[2])&&SHK[i]==SHK[2]&&ZLWPN[i]==ZLWPN[2]&&CRG[i]===CRG[2],'with its own row in every per-weapon table, starting as a copy of its source');
ok(SHG.find(q=>q[1].includes(2))[1].includes(i)&&SHG.flatMap(q=>q[1]).filter(k=>k==i).length==1,'it is listed in the store beside its source');
ok(Object.keys(PS).every(c=>!PS[c].gun||!PS[c].gun[2]||PS[c].gun[i]===PS[c].gun[2]),'survivors still on the old sheet show the source\\'s picture for it');
wxPut(i,{n:'Sawn-off',d:4,mag:2,cost:300,tr:1});wxLook(i,weGameLook(2));
ok(WP[i].n=='Sawn-off'&&MAG[i]==2&&WP[2].n=='Shotgun'&&MAG[2]!=2&&J([WP.slice(0,WXBASE),MAG.slice(0,WXBASE),RLT.slice(0,WXBASE),AMT.slice(0,WXBASE),FSN.slice(0,WXBASE),RLS.slice(0,WXBASE),MZ.slice(0,WXBASE),FS.slice(0,WXBASE),SHK.slice(0,WXBASE)])==all0,'its numbers are its own: no other weapon changes');
ok(bpTier(i)==1&&bpPrice(i)==bpPrice(3),'its tier puts it among that tier\\'s blueprints, at that tier\\'s price');
const A=S.ac;wpA(A);ok(A.wp.length==WP.length&&A.cm.length==WP.length&&A.wp[i].l==1,'a save grows a level and camo row for it');
ok(!!crGunPx(i,0,0)&&peSame(crGunPx(i,0,0).b,crGunPx(2,0,0).b)&&peSame(paint(i,0,0),paint(2,0,0)),'the game draws a survivor holding it');
const src=weSrcGame(i);ok(src&&src.name=='Sawn-off'&&src.slot==i&&!src.mine,'it opens in the Weapon Editor like any game weapon');
WELQ='';WELC='all';ok(weLibList().find(x=>x.n=='Sawn-off').nw&&weLibCards().includes('ADDED'),'and is marked ADDED in the weapon list');
armory(i);ok(ui.innerHTML.includes('Sawn-off')&&ui.innerHTML.includes(WP.length+' GUNS'),'the armory lists it');bpTab();ok(ui.innerHTML.includes('Sawn-off')&&ui.innerHTML.includes('/ '+WP.length+' guns'),'the blueprints page lists it');
S.ac.bl=5;S.ac.pts=99999;bpInit(S.ac);bpBuy(i);ok(S.ac.bp.includes(i)&&bpHas(S.ac,i),'its blueprint can be bought');
start();tick(30);P.cash=99999;mode='shop';SHX.t='guns';shop();ok(ui.innerHTML.includes('>Sawn-off<'),'the store lists it');buy(i);ok(P.own.includes(i)&&P.cur==i&&P.mg[i]==2,'and sells it, with its own magazine');
mode='play';ui.innerHTML='';inp=()=>({mx:300,my:0,fire:true});secs(1.2);const fired=P.mg[i]<2||P.rl>0;inp=()=>({mx:300,my:0,fire:false});secs(3);ok(fired&&P.mg[i]==2,'it fires and reloads in a run');
ok(J(SHG)!=g0&&!ERRS.length,'all of it without a game error: '+ERRS.join(' | '));}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
})();
`, { html, quiet: false });
  await global.__zdW;

  // ----- APPLY TO THE GAME, in a scratch copy of the repo -----
  for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(SB, d), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SB, 'index.html'));
  const WPP = require(path.join(SB, 'tools', 'lib', 'weapon-publish.js')), f = path.join(SB, 'src', 'js', 'data', 'weapon-edits.js'), before = fs.readFileSync(f, 'utf8');
  const art = new Uint8Array(6 * 3 * 4); for (let i = 0; i < art.length; i += 4) { art[i] = 200; art[i + 1] = 30 + i; art[i + 2] = 7; art[i + 3] = i % 12 ? 255 : 128 }
  const look = { w: 6, h: 3, b64: Buffer.from(art).toString('base64'), pts: { p: [1.5, 2], t: [6, 1.5], f: [3.5, 2] }, cls: 'rifle', hold: 'hip', kick: 2.5 };
  ok(!WPP.publish({ i: 'x' }).ok && !WPP.publish({ i: -1 }).ok && !WPP.publish({ i: 3 }).ok, 'a weapon number and something to change are needed');
  ok(!WPP.publish({ i: 3, look: Object.assign({}, look, { b64: look.b64.slice(0, 20) }), noBuild: true }).ok, 'a picture that did not arrive whole is refused');
  ok(!WPP.publish({ i: 3, look: Object.assign({}, look, { pts: { p: [1, 1] } }), noBuild: true }).ok && !WPP.publish({ i: 3, look: Object.assign({}, look, { hold: '../x' }), noBuild: true }).ok, 'so is a look with no barrel tip or an unknown hold');
  ok(fs.readFileSync(f, 'utf8') === before, 'a refused apply writes nothing');
  const r = WPP.publish({ i: 3, name: 'Rifle', look, st: { d: 7.25, mag: 9999, r: 'abc', n: 'Ri<fle' }, note: 'test edit', by: 'tester', noBuild: true });
  ok(r.ok && r.file === 'src/js/data/weapon-edits.js' && r.look === 1, 'APPLY writes the weapon into the edits file');
  const e1 = WPP.state().entries[3]; ok(e1 && e1.art.b64 === look.b64 && JSON.stringify(e1.pts.p) === '[1.5,2]' && e1.hold === 'hip' && e1.kick === 2.5 && e1.st.d === 7.25 && e1.st.mag === 500 && e1.st.r === undefined && e1.st.n === 'Rifle', 'exactly the picture sent, with numbers kept inside their ranges');
  ok(fs.readFileSync(f, 'utf8').startsWith(before.slice(0, before.lastIndexOf('const WPED'))) && fs.readdirSync(path.join(SB, '.map-history', 'weapons')).length === 1, 'the file keeps its header, and the one replaced is backed up');
  ok(/weapon 3 `Rifle` changed in the Weapon Editor: look and numbers \(d, mag, n\) · test edit · tester/.test(fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8')), 'the change is logged in docs/ASSET-CHANGES.md');
  const r2 = WPP.publish({ i: 3, st: { cost: 500 }, noBuild: true }); ok(r2.ok && WPP.state().entries[3].st.d === 7.25 && WPP.state().entries[3].st.cost === 500 && WPP.state().entries[3].art.b64 === look.b64, 'a later apply of numbers alone keeps the look and the earlier numbers');
  ok(!WPP.publish({ i: 3, st: { cost: 500 }, noBuild: true }).ok, 'applying the same again is refused');
  // the game built from it carries the edit; the tables themselves are untouched
  const tb = fs.readFileSync(path.join(SB, 'src', 'js', 'data', 'tables.js'), 'utf8'); ok(tb === fs.readFileSync(path.join(ROOT, 'src', 'js', 'data', 'tables.js'), 'utf8'), 'the weapon tables themselves are never rewritten');
  { const c = spawnSync(process.execPath, [path.join(SB, 'tools', 'build.js')], { cwd: SB, encoding: 'utf8', timeout: 300000 }); ok(c.status === 0, 'the game builds with the edit in');
    const c2 = spawnSync(process.execPath, ['-e', "const H=require('./tools/lib/headless');H.runSuite(\"boot();const g=crGunPx(3,0,0),A=CRGA[3];console.log('R '+JSON.stringify([WP[3].d,MAG[3],WP[3].cost,g.b.w,g.b.h,g.b.d[3],A.p,A.k,CRGHOLD[3],!!WXORIG[3],WP[2].d,ERRS.length]))\",{html:'index.html',quiet:false})"], { cwd: SB, encoding: 'utf8', timeout: 120000 });
    const m = /R (\[.*\])/.exec(c2.stdout || ''), v = m ? JSON.parse(m[1]) : []; ok(v[0] === 7.25 && v[1] === 500 && v[2] === 500 && v[3] === 6 && v[4] === 3 && v[5] === 128 && JSON.stringify(v[6]) === '[1.5,2]' && v[7] === 2.5 && v[8] === 'hip' && v[9] === true && v[11] === 0, 'the built game has the weapon as applied: numbers, the exact picture (see-through pixels kept), points, hold, recoil ' + (m ? m[1] : (c2.stderr || '').slice(0, 200))); }
  // the helper's endpoints
  const dev = require(path.join(SB, 'tools', 'dev.js')); await new Promise(res => dev.server.listen(0, '127.0.0.1', res)); const port = dev.server.address().port;
  const req = (p, o) => new Promise((res, rej) => { const body = o && o.body ? JSON.stringify(o.body) : null, q = http.request({ host: '127.0.0.1', port, path: p, method: body ? 'POST' : 'GET', headers: Object.assign({ Host: 'localhost:' + port }, o && o.h || {}) }, r => { let s = ''; r.on('data', c => s += c); r.on('end', () => { let j = null; try { j = JSON.parse(s) } catch (e) {} res({ status: r.statusCode, j, s }) }) }); q.on('error', rej); if (body) q.write(body); q.end() });
  const tok = dev.TOKEN, hd = { 'X-ZD-Token': tok, 'Content-Type': 'application/json' };
  const n0 = await req('/api/weapons/publish', { body: { i: 5, st: { d: 1 } }, h: { 'Content-Type': 'application/json' } }); ok(n0.status === 403 && !WPP.state().entries[5], 'without the helper\'s key nothing is applied');
  const hp = await req('/api/weapons/publish', { body: { i: 5, name: 'H.Shotgun', st: { d: 4 }, note: 'via helper' }, h: hd }); ok(hp.j && hp.j.ok && WPP.state().entries[5].st.d === 4 && /const WPED = \{\n "3": .*\n "5": \{"st":\{"d":4\}\}/s.test(fs.readFileSync(path.join(SB, 'index.html'), 'utf8')), 'with the key it applies, and the rebuilt game carries it');
  const st = await req('/api/weapons/state', { h: hd }); ok(st.j && st.j.ok && st.j.edited.join() === '3,5', 'the helper says which weapons carry edits');
  const rv = await req('/api/weapons/revert', { body: { i: 5 }, h: hd }); ok(rv.j && rv.j.ok && !WPP.state().entries[5], 'RESTORE takes a weapon\'s edits out');
  const rv2 = await req('/api/weapons/revert', { body: { i: 5 }, h: hd }); ok(rv2.j && !rv2.j.ok, 'a weapon with no edits has nothing to restore');
  await new Promise(res => dev.server.close(res)); try { if (dev.stop) dev.stop() } catch (e) {}
  ok(WPP.revert({ i: 3, noBuild: true }).ok && fs.readFileSync(f, 'utf8') === before, 'with every edit restored the edits file is byte for byte as it began');

  // ----- ADD TO THE GAME: a new weapon for every player -----
  const full = { d: 4, r: .5, p: 8, sp: .5, mag: 2, rlt: 1.2, cost: 300, tr: 1, bv: 480, bl: .5 };
  ok(WPP.baseCount() === 23 && WPP.state().base === 23 && WPP.state().added.length === 0, 'the publisher reads how many weapons the tables hold (23)');
  ok(!WPP.add({ i: 24, from: 2, name: 'Sawn-off', look, st: full, noBuild: true }).ok && !WPP.add({ i: 22, from: 2, name: 'Sawn-off', look, st: full, noBuild: true }).ok, 'a new weapon can only take the next number (23), never skip one or take an old one');
  ok(!WPP.add({ i: 23, from: 23, name: 'Sawn-off', look, st: full, noBuild: true }).ok && !WPP.add({ i: 23, from: 2, name: '', look, st: {}, noBuild: true }).ok && !WPP.add({ i: 23, from: 2, name: 'Sawn-off', st: full, noBuild: true }).ok, 'it needs a weapon to be made from, a name and a picture');
  ok(fs.readFileSync(f, 'utf8') === before, 'a refused add writes nothing');
  const a1 = WPP.add({ i: 23, from: 2, name: 'Sawn-off', look, st: full, note: 'new gun', by: 'tester', noBuild: true }), a2 = WPP.add({ i: 24, from: 7, name: 'Pulse', look, st: { d: 6, cost: 900, tr: 2 }, noBuild: true });
  ok(a1.ok && a1.i === 23 && a2.ok && a2.i === 24 && WPP.state().added.join() === '23,24' && WPP.state().entries[23].from === 2 && WPP.state().entries[23].st.n === 'Sawn-off', 'ADD TO THE GAME writes it as weapon 23, and the next as 24');
  ok(/NEW weapon 23 `Sawn-off` added from the Weapon Editor \(made from weapon 2\) · new gun · tester/.test(fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8')), 'the new weapon is logged');
  ok(WPP.publish({ i: 23, st: { d: 5 }, noBuild: true }).ok && WPP.state().entries[23].from === 2 && WPP.state().entries[23].st.d === 5 && WPP.state().entries[23].st.mag === 2, 'an added weapon is changed later like any other (it stays an added weapon)');
  ok(!WPP.revert({ i: 23, noBuild: true }).ok && WPP.state().entries[23], 'RESTORE does not apply to it: it has no original');
  ok(!WPP.remove({ i: 23, noBuild: true }).ok && !WPP.remove({ i: 3, noBuild: true }).ok && WPP.state().added.join() === '23,24', 'only the newest added weapon can be removed, so no other number moves');
  // the game built with both: every screen, a run, a save
  { const c = spawnSync(process.execPath, [path.join(SB, 'tools', 'build.js')], { cwd: SB, encoding: 'utf8', timeout: 300000 }); ok(c.status === 0, 'the game builds with two added weapons');
    const script = "const H=require('./tools/lib/headless');H.runSuite(\"boot();const has=s=>ui.innerHTML.includes(s),R={};S.ac.pts=99999;S.ac.bl=5;R.n=WP.length;R.base=WXBASE;R.w19=[WP[23].n,WP[23].d,WP[23].p,MAG[23],AMT[23],WP[23].tr,!!CRGX[23],CRGHOLD[23],CRGA[23].k];R.w20=[WP[24].n,WP[24].d,!!WP[24].lz,WP[24].cost];R.orig=Object.keys(WXORIG).length;armory(24);R.arm=has('Pulse')&&has('25 GUNS');bpTab();R.bp=has('Sawn-off')&&has('/ 25 guns');bpInit(S.ac);bpBuy(23);bpBuy(24);R.own=S.ac.bp.join();start();tick(30);P.cash=99999;mode='shop';SHX.t='guns';shop();R.store=has('>Sawn-off<')&&has('>Pulse<');buy(23);R.buy=P.own.includes(23)&&P.mg[23]==2;mode='play';ui.innerHTML='';inp=()=>({mx:300,my:0,fire:true});secs(1.2);R.fired=P.mg[23]<2||P.rl>0;inp=()=>({mx:300,my:0,fire:false});wpA(S.ac);S.ac.wp[23].k=7;R.errs=ERRS.length;console.log('R '+JSON.stringify(R));console.log('SAVE '+JSON.stringify(S))\",{html:'index.html',quiet:false})";
    const c2 = spawnSync(process.execPath, ['-e', script], { cwd: SB, encoding: 'utf8', timeout: 180000, maxBuffer: 1 << 26 }), m = /R (\{.*\})/.exec(c2.stdout || ''), v = m ? JSON.parse(m[1]) : {}; global.__save21 = (/SAVE (\{.*\})/.exec(c2.stdout || '') || [])[1] || '';
    ok(v.n === 25 && v.base === 23 && JSON.stringify(v.w19) === JSON.stringify(['Sawn-off', 5, 8, 2, 'sh', 1, true, 'hip', 2.5]) && JSON.stringify(v.w20) === JSON.stringify(['Pulse', 6, true, 900]) && v.orig === 0, 'the built game has 25 weapons: the two new ones with their own numbers, pictures and holds, firing like their sources ' + (m ? m[1] : (c2.stderr || '').slice(0, 300)));
    ok(v.arm && v.bp && v.own === '23,24' && v.store && v.buy && v.fired && v.errs === 0, 'they are in the armory, the blueprints and the store, can be bought and fired, with no game error');
    const cat = fs.readFileSync(path.join(SB, 'docs', 'ASSETS.md'), 'utf8'); WPP.publish({ i: 24, st: { d: 7 } }); ok(!cat.includes('Pulse') && fs.readFileSync(path.join(SB, 'docs', 'ASSETS.md'), 'utf8').includes('Pulse'), 'applying through the helper also brings the asset catalog up to date'); }
  // a save from that game, loaded by the game without them (as after a removal, or on an older build)
  { let out = ''; const lg = console.log; console.log = (...a) => { out += a.join(' ') + '\n' };
    try { H.runSuite("boot();const R={};R.n=WP.length;armory(0);R.wp=S.ac.wp.length+','+S.ac.cm.length;bpInit(S.ac);R.bp=S.ac.bp.join();R.has=bpHas(S.ac,23);start();tick(30);R.mode=mode;R.own=P.own.every(i=>!!WP[i]);R.errs=ERRS.length;console.log('R '+JSON.stringify(R))", { html, quiet: true, storage: { deadyard: global.__save21 } }) } finally { console.log = lg }
    const m = /R (\{.*\})/.exec(out), v = m ? JSON.parse(m[1]) : {}; ok(global.__save21.length > 100 && v.n === 23 && v.wp === '23,23' && v.bp === '' && v.has === false && v.mode === 'play' && v.own && v.errs === 0, 'a save that knows the added weapons loads in the game without them: nothing breaks, only those guns are gone ' + (m ? m[1] : out.slice(0, 200))); }
  ok(WPP.remove({ i: 24, noBuild: true }).ok && WPP.remove({ i: 23, noBuild: true }).ok && fs.readFileSync(f, 'utf8') === before, 'removed newest first, the edits file is byte for byte as it began');

  // ----- the public build has the editor and none of the developer part -----
  { const t = require(path.join(ROOT, 'tools', 'build.js')).build({ public: true }); ok(t.includes('function weLib(') && t.includes('function wxLook(') && t.includes('const WPED = {}') && t.includes('function weTest('), 'the public build has the Weapon Editor'); ok(!/function weDevFile|weapons\/publish|weapons\/revert|weapons\/add|weapons\/remove|function weDevApply|function weDevAdd/.test(t) && t.includes('function wxAdd('), 'and none of APPLY or ADD TO THE GAME (but it can play a game that has added weapons)') }
} catch (e) { ok(false, 'the suite ran to the end: ' + (e && e.stack || e)) }
finally { try { fs.rmSync(SB, { recursive: true, force: true }) } catch (e) {} }
done();
})();
