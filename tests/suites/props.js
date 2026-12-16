// Prop Studio (Phase 1): the prop format and registry (props/registry.js), the sample official props (src/props/), player props
// (My props), maps that carry their props (customProps), the Studio and its test arena (editor/prop-studio.js), official publishing
// and EDIT OFFICIAL PROP (tools/lib/prop-publish.js, tools/dev.js, dev/prop-publish.js) and the public build. Everything that writes
// files runs in a scratch copy of the repo, never on src/props/.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawnSync } = require('child_process');
const H = require('../../tools/lib/headless'), ROOT = H.ROOT;
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
const done = () => { console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0) };
const SB = fs.mkdtempSync(path.join(os.tmpdir(), 'zd-props-'));
for (const d of ['src', 'tools', 'docs']) fs.cpSync(path.join(ROOT, d), path.join(SB, d), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(SB, 'index.html'));
try { fs.unlinkSync(path.join(SB, 'docs', 'ASSET-CHANGES.md')) } catch (e) {}
const run = (args) => spawnSync(process.execPath, args, { cwd: SB, encoding: 'utf8', timeout: 300000 });
(async () => {
try {
  global.__zdOk = ok;
  // ----- in the game: the format, the samples, My props, maps carrying props, overrides, the Studio and the arena -----
  const errs = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);
   // the format: a picture survives encoding exactly; mistakes are refused with reasons
   const w=13,h=9,px=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){const k=i*4;if(i%5){px[k]=(i*37)&255;px[k+1]=(i*11)&255;px[k+2]=200;px[k+3]=255}}
   const art=prArtFrom(px,w,h),back=prArtPx(art);T(back&&back.length==px.length&&back.every((v,i)=>v==px[i]),'a picture is stored exactly (palette + run lengths)');
   const def={format:'zombdash-prop',version:1,id:'u_test01_box',name:'Test box',category:'furniture',art,foot:{x:-6,y:-4,w:12,h:4},solid:true,shots:'over',height:20};
   T(prVal(def,{player:true}).ok,'a player prop passes');
   T(!prVal(Object.assign({},def,{version:2}),{player:true}).ok,'a prop file from a newer game is refused');
   T(!prVal(Object.assign({},def,{id:'box'}),{player:true}).ok,'a player prop\\'s id must start u_');
   T(!prVal(Object.assign({},def,{id:'u_x'}),{}).ok&&!prVal(Object.assign({},def,{id:'couch'}),{}).ok,'an official id may not start u_ or take a built-in prop\\'s name');
   T(!prVal(Object.assign({},def,{art:{w:300,h:10,pal:['#00000000'],px:''}}),{player:true}).ok,'a picture over 256 pixels is refused');
   T(!prVal(Object.assign({},def,{art:{w:4,h:4,pal:['#00000000'],px:'!!!'}}),{player:true}).ok,'damaged picture data is refused');
   T(prVal(Object.assign({},def,{name:'<b>x</b>'}),{player:true}).def.name.indexOf('<')<0,'names can\\'t carry HTML');
   // the five samples
   const S_={coffee_table_low:{s:1,cf:2,h:12},bookcase_tall:{s:1,cf:1,h:64},school_desk_chair:{s:1,cf:2,h:26},papers_scattered:{s:0},palm_tall_potted:{s:1,cf:1,see:1}};
   for(const k in S_){const e=S_[k],B=cmOB(k);T(B&&PRSRC[k]=='official'&&EDPN[k],'sample '+k+' is an official prop in the editor\\'s library');if(!B)continue;
    T(!!cmSolid({k})==!!e.s,k+(e.s?' blocks walking':' blocks nothing'));if(e.s)T((B.cf||1)==e.cf,k+(e.cf==2?': shots fly over it':': it stops shots'));
    if(e.h)T(PVPH[k]==e.h,k+' stands '+e.h+' tall in 2.5D');if(e.see)T(B.ov==1&&B.ova==.35&&B.ovt==4&&!PVPH[k],k+' stands over people and fades to 0.35 when someone is behind it')}
   {const o={id:'q',k:'papers_scattered',x:100,y:100};T(!cmObjBoxes0||!cmObjBoxes0(o)||!cmObjBoxes0(o).length,'the scattered papers have no collision boxes')}
   {const b=cmObjBoxes0({id:'q',k:'coffee_table_low',x:200,y:300});T(b&&b.length&&b[0][4]==2,'the low table\\'s box lets shots over (flag 2)')}
   // Phase 2: the samples' 2.5D, people, shadow settings reach the game's tables
   {const bk=cmOB('bookcase_tall');T(PVMB.bookcase_tall&&PVMB.bookcase_tall.join()=='4,12,64,-12'&&PVMK.has('bookcase_tall'),'the bookcase is a 2.5D box (top rows 1-3), 12 deep, 64 tall, standing on its ground box');
    T(bk.occ==1&&bk.ova==.5&&!bk.ov,'the bookcase hides people behind it, half see-through');T(bk.shd&&bk.shd.len==1&&cmOB('coffee_table_low').shd.len==.6&&!cmOB('papers_scattered').shd,'the samples cast shadows (the papers don\\'t)')}
   {const P2=Object.assign({},def,{id:'u_t2_x'}),v=x=>prVal(Object.assign({},P2,x),{player:true}).def;
    T(v({shots:'through'}).shots=='through'&&v({shots:'sideways'}).shots=='block','bullets: block, over, through or auto; anything else is block');
    T(prShotFlag(v({shots:'auto',height:12}))==2&&prShotFlag(v({shots:'auto',height:40}))==1&&prShotFlag(v({shots:'through'}))==2,'auto: bullets fly over anything lower than '+PRBH+'; through lets them pass');
    const L=v({lights:Array.from({length:12},(_,i)=>({x:i,y:-5,r:9999,color:'red',strength:9,flicker:'disco',beam:500,aim:45}))}).lights;
    T(L.length==PRLT&&L[0].r==400&&L[0].color=='#ffe2a8'&&L[0].strength==1.5&&!L[0].flicker&&L[0].beam==180,'lamps: at most '+PRLT+', each kept in range (reach, colour, brightness, flicker, beam)');
    const b=v({model:'box',height:30});T(b.model=='box'&&b.split==1&&b.depth==10,'a 2.5D box gets a top line and a depth');
    T(v({seeThrough:.4}).occlude=='over'&&v({seeThrough:.4}).fade==.4,'a Phase 1 prop (seeThrough) reads as hanging over people');
    T(v({occlude:'behind'}).fade==.55&&v({occlude:'over'}).fade==.35&&!('fade' in v({})),'people and it: how much shows over them defaults to 55% (behind) or 35% (over)');
    T(v({shadow:{len:9,dir:400}}).shadow.len==3&&v({shadow:{len:9,dir:400}}).shadow.dir==359&&!v({}).shadow,'a shadow\\'s length and direction stay in range; none unless asked')}
   {const s=prShadowAt({k:'bookcase_tall',x:100,y:100},{lt:null}),n=prShadowAt({k:'bookcase_tall',x:100,y:100},{lt:{t:'sunset',a:.6}}),r=prShadowAt({k:'bookcase_tall',x:100,y:100},{feats:[{f:'roof',x:0,y:0,w:300,h:300}]});
    T(s&&s.u==CSU&&Math.abs(s.L-CST.day.L*64/66)<.01,'a shadow falls the way the characters\\' do, as long as its 2.5D height');T(n.L>s.L&&r.u==CSD&&r.L<s.L,'longer at sunset, short and straight down under a roof')}
   {const d=cmNew({name:'L',w:10,h:10});d.obj.push({id:'l1',k:'coffee_table_low',x:50,y:50});prReg(Object.assign({},def,{id:'u_lamp_x',lights:[{x:2,y:-10,r:60,color:'#ff8800',flicker:'fire'}]}),'mine');d.obj.push({id:'l2',k:'u_lamp_x',x:200,y:200});
    const S=cmLightSrc(d);T(S.length==1&&S[0].x==202&&S[0].y==190&&S[0].c=='#ff8800'&&S[0].f=='fire','a prop\\'s lamps light the map (from its feet, its colour and flicker)');prUnreg('u_lamp_x')}
   {T(prAsDef2('lamp',cmOB('lamp')).lights[0].r==CMLP.lamp[2],'a built-in lamp opens in the Studio with its light');
    T(prOverride({format:'zombdash-prop-override',version:1,kind:'lamp',lights:[{x:0,y:-8,r:150,color:'#88ccff'}]}).ok&&!CMLP.lamp&&cmOB('lamp').lt[0].r==150,'an edit of a built-in lamp replaces its light');prUnoverride('lamp');T(CMLP.lamp&&!cmOB('lamp').lt,'undoing it brings the old light back');
    T(prOverride({format:'zombdash-prop-override',version:1,kind:'bookshelf',height:80}).ok&&PVMB.bookshelf[2]==80&&PVPH.bookshelf==80,'an edit of a built-in prop\\'s height raises its 2.5D box');prUnoverride('bookshelf');T(PVMB.bookshelf[2]==64&&PVPH.bookshelf==64,'and undoing it lowers it again');
    T(prOverride({format:'zombdash-prop-override',version:1,kind:'bookshelf',model:'stack'}).ok&&!PVMB.bookshelf&&!PVMK.has('bookshelf'),'an edit can stack a built-in prop\\'s picture instead of its box');prUnoverride('bookshelf');T(PVMB.bookshelf&&PVMK.has('bookshelf'),'and undoing it brings the box back')}
   {const a=psArena('crate',1,false,'night');T(a.lighting&&a.lighting.time=='night'&&a.props.some(p=>p.kind=='lamp'),'the arena can be at night, with a lamp beside your prop');T(!psArena('crate',1,false,'day').lighting,'by day it has no lighting')}
   // Phase 3: parts, frames, damage, colour variants, prefabs
   {for(const k in PPSTART){const r=ppRender(PPSTART[k][1]);T(r&&r.w<=256&&r.h<=256&&r.px.some((v,i)=>i%4==3&&v>0),'the parts start '+k+' draws a picture ('+(r&&r.w)+' by '+(r&&r.h)+')')}
    const q=ppVal({t:'box',x:999,y:-5,w:0,m:'gold',c:'red'});T(q.x==PPLIM.XY&&q.y==0&&q.w==1&&q.m=='wood'&&!q.c,'a part is kept in range: unknown materials become wood');T(!ppVal({t:'dragon'}),'an unknown part type is refused');
    const a=ppAuto(PPSTART.table[1],30);T(a.height==15&&a.foot.w>=30&&a.foot.h>0&&a.split>0,'the parts suggest a ground box and a 2.5D height (the table: '+a.height+' tall)');
    const P2=prVal(Object.assign({},def,{id:'u_parts_x',parts:PPSTART.crate[1]}),{player:true}).def;T(P2.parts&&P2.parts.length==1&&P2.parts[0].s=='planks','a prop keeps the parts it was built from')}
   {const art2=prArtFrom(px.map((v,i)=>i%4==3?(i%8==3?v:0):v),w,h),bad=prArtFrom(new Uint8ClampedArray(4*4*4).fill(255),4,4);
    const v1=prVal(Object.assign({},def,{id:'u_fr_x',frames:[art2,art2],anim:{fps:99,seq:[0,1,7]},damage:{hp:0,damaged:1,broken:5,sound:'boom'}}),{player:true});
    T(v1.ok&&v1.def.frames.length==2&&v1.def.anim.fps==30&&v1.def.anim.seq.join()=='0,1','frames: animation speed and frame list kept in range');T(v1.def.damage.hp==1&&v1.def.damage.damaged==1&&!('broken' in v1.def.damage)&&v1.def.damage.sound=='wood','damage: strength, looks and sound kept in range');
    T(!prVal(Object.assign({},def,{id:'u_fr_y',frames:[bad]}),{player:true}).ok,'a frame of another size is refused');
    prReg(Object.assign({},def,{id:'u_fr_x',frames:[art2,art2],anim:{fps:4},damage:{hp:30,damaged:1,broken:2}}),'mine');const B=cmOB('u_fr_x');
    T(B.dyn&&typeof B.an=='function'&&!PVPH.u_fr_x&&B.cf==1,'an animated or breakable prop is drawn each frame, stays flat in 2.5D and stops bullets');
    const H0=HS;HS={};const o={id:'b1',k:'u_fr_x',x:300,y:300},bx=cmObjBoxes(o);T(bx.length&&bx[0].po===o,'a breakable prop collision boxes know their prop');
    const W0=WL;WL=[bx[0],[0,0,5,5,1]];prHit(o,{d:10,x:300,y:290});T(prSt(o).hp==20&&prFrame(B,o,0)!=1,'a bullet takes off its damage');prHit(o,{d:10,x:300,y:290});T(prFrame(B,o,0)==1,'half broken: the damaged look');
    prHit(o,{d:10,x:300,y:290});T(prSt(o).br&&prFrame(B,o,0)==2&&WL.length==1,'broken: the broken look, and it no longer blocks');HS={};T(!prSt(o).br&&prSt(o).hp==30,'the next run starts it whole');HS=H0;WL=W0;prUnreg('u_fr_x')}
   {const ra=prRecolor(art,[{from:art.pal[1].slice(0,7),to:'#20c040'}]);T(ra.pal.length==art.pal.length&&ra.pal[1]!=art.pal[1]&&ra.pal[0]==art.pal[0],'a colour variant changes the colours near the one chosen, keeping the rest');
    prReg(Object.assign({},def,{id:'u_var_x',variants:[{name:'Green',swaps:[{from:'#ff00c8',to:'#20c040'}]},{name:'Red',swaps:[{from:'#ff00c8',to:'#c02020'}]}]}),'mine');const B=cmOB('u_var_x');
    T(B.pc&&B.pc.length==3&&B.pc[0][1]=='Original'&&B.pc[1][1]=='Green'&&new Set(B.pc.map(c=>c[0])).size==3,'variants become the map editor colour choices');T(edPalOf({k:'u_var_x'}).length==3,'the map editor offers them');prUnreg('u_var_x')}
   {T(prOverride({format:'zombdash-prop-override',version:1,kind:'crate',damage:{hp:20,sound:'wood'}}).ok&&cmOB('crate').dyn&&cmOB('crate').cf==cmOB('crate').cf&&cmObjBoxes({id:'c',k:'crate',x:50,y:50})[0].po,'an edit can make a built-in prop breakable');
    prUnoverride('crate');T(!cmOB('crate').dyn&&!cmObjBoxes({id:'c',k:'crate',x:50,y:50})[0].po,'and undoing it makes it whole again')}
   {T(!edPfVal({items:'no'})&&!edPfVal({items:[{t:'x',o:{x:1,y:1}}]}),'a broken prefab is refused');const pv=edPfVal({n:'<b>Desk</b> set',cat:'Rooms',w:40,h:40,items:[{t:'o',o:{k:'sdesk',x:10,y:20}},{t:'q',o:{}}]});T(pv&&pv.items.length==1&&pv.n.indexOf('<')<0&&pv.cat=='Rooms','a prefab is checked: only things the map editor knows')}
   // My props: registered, saved on this device, in the library
   globalThis.__zdA=(async()=>{
    const r=await prPutMine(def);T(r.ok&&PRSRC.u_test01_box=='mine'&&edAssets().some(a=>a.k=='u_test01_box'),'SAVE puts a player prop in My props and the map editor\\'s library');
    const kv=await msGet('kv','props');T(kv&&kv.list&&kv.list.some(p=>p.id=='u_test01_box'),'My props are kept on this device');
    // a map that uses it carries it; another player without it gets it from the map
    const d=cmNew({name:'Carry test',w:20,h:15});d.obj.push({id:'o1',k:'u_test01_box',x:200,y:200,ly:'obj'});const j=cmWrite(d);
    T(Array.isArray(j.customProps)&&j.customProps.length==1&&j.customProps[0].id=='u_test01_box','a map file carries the player props it uses (customProps)');
    prUnreg('u_test01_box');PRMINE.length=0;T(!cmOB('u_test01_box'),'(a player who doesn\\'t have the prop)');
    const rd=cmRead(JSON.stringify(j));T(rd.doc&&PRSRC.u_test01_box=='map'&&cmOB('u_test01_box').cf==2,'opening the map registers its prop, with its settings');
    T(cmObjBoxes0({id:'o1',k:'u_test01_box',x:200,y:200}).length==1,'the carried prop blocks as it should');
    const j2=cmWrite(rd.doc);T(j2.customProps&&j2.customProps.length==1,'saving it again keeps the prop in the map');
    const bad=JSON.parse(JSON.stringify(j));bad.customProps=[{format:'zombdash-prop',version:1,id:'u_evil_x',name:'x',art:{w:9999,h:1}}];bad.id='carry-2';
    T(cmRead(JSON.stringify(bad)).doc&&!cmOB('u_evil_x'),'a broken carried prop is skipped; the map still opens');
    let allOk=true;for(const m of Object.keys(BIMF)){const x=cmWrite(cmRead(JSON.stringify(BIMF[m])).doc);if(x.customProps)allOk=false}
    T(allOk,'official maps never carry props (they use the official library)');
    const old=cmRead(JSON.stringify(BIMF[0]));T(old.doc&&!old.doc.cprops,'a map from before Prop Studio opens as before');
    // EDIT OFFICIAL PROP: an override changes a built-in prop, and undoing it puts the very same one back
    const c0=cmOB('couch'),cs=cmSolid({k:'couch'});
    T(prOverride({format:'zombdash-prop-override',version:1,kind:'couch',name:'Old couch',shots:'over',solid:true,foot:{x:-30,y:-14,w:60,h:14}}).ok&&cmOB('couch').cf==2&&EDPN.couch[0]=='Old couch','an edit of a built-in prop changes its settings and name');
    T(cmOB('couch').f===c0.f,'an edit without a new picture keeps the built-in drawing');
    prUnoverride('couch');T(cmOB('couch')===c0&&cmSolid({k:'couch'})==cs&&EDPN.couch[0]!='Old couch','undoing the edit restores the built-in prop exactly');
    T(!prOverride({format:'zombdash-prop-override',version:1,kind:'no_such_prop'}).ok,'an edit of a prop that doesn\\'t exist is refused');
    // the Studio: the Workshop button, a copy of a built-in prop, save, TEST in the arena, back
    T(/wsEdGo\\('prop'\\)/.test(wsHomePage(''))&&String(wsEd('prop').go).includes('psOpen()'),'the Workshop has a Prop Editor tile that opens Prop Studio');
    await psOpen('couch');T(document.getElementById('ps')&&PST&&/^u_/.test(PST.def.id)&&PST.kind=='new','copying a built-in prop opens a new prop of your own');
    T(typeof psDevTop=='undefined'||psDevTop(PST)=='','without the developer helper there\\'s no PUBLISH');
    PST.def.name='Couch copy';await psSave();T(PST.kind=='mine'&&PRSRC[PST.def.id]=='mine','SAVE keeps the copy in My props');
    const id=PST.def.id;PST.cnt=4;psTest();T(ED&&ED.src=='proptest'&&mode=='play','TEST plays the arena in the real game');
    T(ED.d.obj.filter(o=>o.k==id).length==4&&ED.d.obj.some(o=>o.k=='crate'),'the arena has 4 copies and built-in props beside them');
    for(let i=0;i<30;i++)tick(1/60);T(ptBackTxt()=='BACK TO PROP STUDIO','the pause menu\\'s button says BACK TO PROP STUDIO');
    await edSave();T(!(await msGet('maps','prop-test')),'the arena is never saved among the player\\'s maps');
    ptEnd();T(!ED&&document.getElementById('ps')&&PST&&PST.def.id==id&&mode!='play','BACK TO PROP STUDIO goes straight back to the Studio, not the map editor');
    const dr=await msGet('kv','draft');T(!dr||!dr.doc||dr.doc.id!='prop-test','the arena is never kept as a crash draft');
    PST.cnt=25;psTest();T(ED.d.obj.filter(o=>o.k==id).length==25,'the arena can hold 25 copies');ptEnd();
    {const D0=JSON.parse(JSON.stringify(PST.def));PST.def.damage={hp:20,sound:'wood'};PST.dirty=true;PST.cnt=1;psTest();const bx=WL.find(w=>w.po),o=bx&&bx.po;T(!!o,'the arena has the breakable prop');
     if(o){for(const z of zs)z.hp=0;const pw=WL.length;for(let n=0;n<3&&!prSt(o).br;n++){bs.push({x:o.x,y:o.y+50,vx:0,vy:-700,l:1,d:10,o:P,g:0});for(let i=0;i<20;i++)tick(1/60)}T(prSt(o).br&&WL.length==pw-1,'bullets fired in the game break it, and its box goes')}
     ptEnd();PST.def=D0;PST.dirty=false}
    {const cf0=cmOB(id).cf;PST.def.shots=cf0==2?'block':'over';PST.dirty=true;PST.cnt=1;psTest();T(cmOB(id).cf!=cf0,'TEST plays your unsaved changes');ptEnd();T(cmOB(id).cf==cf0&&PST.dirty&&PST.def.shots!=(cf0==2?'over':'block'),'afterwards the game has your saved prop again; the Studio still has the unsaved change')}
    {PST.def.lights=[{x:0,y:-10,r:90,color:'#ffcc88',strength:1}];PST.def.shadow={len:1.5};PST.def.occlude='behind';PST.def.fade=.6;PST.def.model='box';PST.def.height=40;psAutoSplit();const d2=psDef();
     T(d2.lights.length==1&&d2.shadow.len==1.5&&d2.occlude=='behind'&&d2.fade==.6&&d2.model=='box'&&d2.split>0&&d2.depth>0,'the Studio writes the Phase 2 settings into the prop');psRender();T(/LIGHTS/.test(document.getElementById('ps').innerHTML)&&/Lamp 1/.test(document.getElementById('ps').innerHTML),'the Studio shows the lamp')}
    {psNewParts('sofa');T(PST.def.parts.length==5&&PST.pauto&&PST.def.height>0&&PST.def.model=='box','NEW FROM PARTS: a sofa, its ground box and 2.5D from its parts');const w0=PST.w;psPart(1,'w',60);T(PST.w>w0&&PST.def.parts[1].w==60,'changing a part draws the picture again');psPart(1,'m','leather');T(PST.def.parts[1].m=='leather','a part material changes');
     psFrameAdd();psFrameAdd();T(PST.fr.length==3&&PST.fi==2,'ADD FRAME adds frames');PST.def.damage={hp:20,damaged:1,broken:2};psFrame(1);psFrameDel();T(PST.fr.length==2&&PST.def.damage.broken==1&&!('damaged' in PST.def.damage),'deleting a frame keeps the damage looks pointing at the right frames');
     psFrame(0);const f0=Array.from(PST.fr[0]).join();psFlip(1);psFlip(1);psRot();psRot();psRot();psRot();T(Array.from(PST.fr[0]).join()==f0,'flips and quarter turns come back to the start');
     T(psShape('line',0,0,4,2).length==5&&psShape('rect',0,0,3,3).length==12&&psShape('rectf',0,0,3,3).length==16&&psShape('ovalf',0,0,9,9).length>50,'lines, boxes and ovals');
     PST.def.variants=[{name:'Blue',swaps:[{from:'#9a6238',to:'#3a6ab0'}]}];const dd=psDef();T(dd.parts&&dd.frames&&dd.frames.length==1&&dd.damage&&dd.variants&&dd.variants[0].name=='Blue','the Studio writes parts, frames, damage and variants into the prop');
     const sv=await prPutMine(dd);T(sv.ok&&cmOB(dd.id).dyn&&cmOB(dd.id).pc,'saved: breakable and with colour choices');
     const pf=edPfProps({n:'With my sofa',cat:'Rooms',w:80,h:60,items:[{t:'o',o:{k:dd.id,x:20,y:30}},{t:'o',o:{k:'crate',x:60,y:30}}]});T(pf.customProps&&pf.customProps.length==1&&pf.customProps[0].id==dd.id,'a prefab carries the custom props it uses');
     prUnreg(dd.id);PRMINE=PRMINE.filter(p=>p.id!=dd.id);const n=edPfTake({format:'zombdash-prefab',version:1,prefab:pf});T(n==1&&cmOB(dd.id)&&PRSRC[dd.id]=='map','importing a prefab file brings its props');EDPF=EDPF.filter(p=>p.n!='With my sofa')}
    await prDelMine(id);T(!cmOB(id),'DELETE removes it from My props');psClose();
   })().catch(e=>T(0,'the props test: '+(e&&e.stack||e)))}
  `, { html: path.join(ROOT, 'index.html') });
  await global.__zdA;
  ok(!errs || !errs.length, 'the in-game tests run without errors ' + (errs || []).slice(0, 2).join(' '));
  // ----- publishing (in a scratch copy): a new official prop, a second revision, an edit of a built-in prop, revert, refusals -----
  const PP = require(path.join(SB, 'tools', 'lib', 'prop-publish.js'));
  const G = H.loadGame({ html: path.join(SB, 'index.html'), expose: ['prArtFrom'] });
  const px = new Uint8ClampedArray(8 * 6 * 4).fill(180), art = G.prArtFrom(px, 8, 6);
  const nd = { format: 'zombdash-prop', version: 1, id: 'test_crate_x', name: 'Test crate', category: 'supplies', art, foot: { x: -4, y: -3, w: 8, h: 3 }, solid: true, shots: 'block', height: 10 };
  const p1 = PP.publish({ def: nd, note: 'first', noBuild: true }), f1 = path.join(SB, 'src', 'props', 'test_crate_x.json');
  ok(p1.ok && p1.rev === 1 && fs.existsSync(f1) && JSON.parse(fs.readFileSync(f1, 'utf8')).id === 'test_crate_x', 'PUBLISH writes a new official prop (src/props/test_crate_x.json, revision 1)');
  const p2 = PP.publish({ def: Object.assign({}, nd, { shots: 'over' }), note: 'shots over', noBuild: true });
  ok(p2.ok && p2.rev === 2 && fs.readdirSync(path.join(SB, '.map-history', 'props', 'test_crate_x')).length === 1, 'publishing again makes revision 2 and backs up revision 1');
  const log = fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8');
  ok(/r1 → r2 · shots over/.test(log) && /Test crate \(`test_crate_x`\) new · first/.test(log), 'both are logged in docs/ASSET-CHANGES.md, newest first');
  ok(!PP.publish({ def: Object.assign({}, nd, { id: 'couch' }), noBuild: true }).ok, 'a new prop may not take a built-in prop\'s name');
  ok(!PP.publish({ def: Object.assign({}, nd, { id: 'u_mine_x' }), noBuild: true }).ok, 'a player id (u_) can\'t be published as official');
  ok(!PP.publish({ def: Object.assign({}, nd, { id: '../../x' }), noBuild: true }).ok && !PP.revert({ kind: '../../x', noBuild: true }).ok, 'names that reach outside src/props are refused');
  const ov = PP.publish({ def: { format: 'zombdash-prop-override', version: 1, kind: 'couch', shots: 'over', solid: true, foot: { x: -30, y: -14, w: 60, h: 14 } }, note: 'shoot over the couch', noBuild: true });
  ok(ov.ok && fs.existsSync(path.join(SB, 'src', 'props', 'overrides', 'couch.json')), 'EDIT OFFICIAL PROP publishes an edit of a built-in prop (src/props/overrides/couch.json)');
  ok(run([path.join(SB, 'tools', 'build.js')]).status === 0, 'the game rebuilds with them');
  const G2 = H.loadGame({ html: path.join(SB, 'index.html'), expose: ['cmOB', 'PRSRC', 'PROV'] });
  ok(G2.PRSRC.test_crate_x === 'official' && G2.cmOB('test_crate_x').cf === 2 && G2.cmOB('couch').cf === 2 && G2.PROV.couch, 'the rebuilt game has the new prop (revision 2) and the edited couch');
  const rv = PP.revert({ kind: 'couch', noBuild: true });
  ok(rv.ok && !fs.existsSync(path.join(SB, 'src', 'props', 'overrides', 'couch.json')) && /back to the built-in/.test(fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8')), 'REVERT TO BUILT-IN removes the edit (backed up, logged)');
  ok(!PP.revert({ kind: 'couch', noBuild: true }).ok, 'reverting a prop with no edit says so');
  // ----- official prefabs: published into src/prefabs, then everyone's ready-made prefabs -----
  const pfx = { n: 'Test corner', cat: 'Rooms', w: 80, h: 60, items: [{ t: 'o', o: { k: 'crate', x: 20, y: 30 } }, { t: 'o', o: { k: 'test_crate_x', x: 60, y: 30 } }] };
  ok(!PP.publishPrefab({ prefab: { n: 'x', w: 10, h: 10, items: [{ t: 'o', o: { k: 'u_abc_x', x: 1, y: 1 } }] }, id: 'bad_one', noBuild: true }).ok, 'a prefab with player props is not published (publish the props first)');
  const pp1 = PP.publishPrefab({ prefab: pfx, id: 'test_corner', note: 'first', noBuild: true }), pp2 = PP.publishPrefab({ prefab: pfx, id: 'test_corner', note: 'again', noBuild: true });
  ok(pp1.ok && pp1.rev === 1 && pp2.rev === 2 && fs.existsSync(path.join(SB, 'src', 'prefabs', 'test_corner.json')) && /prefab Test corner/.test(fs.readFileSync(path.join(SB, 'docs', 'ASSET-CHANGES.md'), 'utf8')), 'PUBLISH AS OFFICIAL writes src/prefabs/test_corner.json (revision 2 the second time), logged');
  ok(!PP.publishPrefab({ prefab: pfx, id: '../x', noBuild: true }).ok, 'a prefab id that reaches outside src/prefabs is refused');
  // ----- the helper: the endpoints need its key -----
  const dev = require(path.join(SB, 'tools', 'dev.js')); await new Promise(r => dev.server.listen(0, '127.0.0.1', r));
  const port = dev.server.address().port;
  const req = (p, o) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, path: p, method: o && o.body ? 'POST' : 'GET', headers: Object.assign({ Host: 'localhost:' + port }, o && o.h || {}) }, r => { let s = ''; r.on('data', c => s += c); r.on('end', () => res({ code: r.statusCode, body: s })) }); q.on('error', rej); if (o && o.body) q.write(JSON.stringify(o.body)); q.end() });
  ok((await req('/api/props/publish', { body: { def: nd } })).code === 403, 'without the key the helper refuses to publish a prop');
  const hp = JSON.parse((await req('/api/props/publish', { h: { 'X-ZD-Token': dev.TOKEN, 'Content-Type': 'application/json' }, body: { def: Object.assign({}, nd, { name: 'Helper crate' }), note: 'via the helper' } })).body);
  ok(hp.ok && hp.rev === 3 && JSON.parse(fs.readFileSync(f1, 'utf8')).name === 'Helper crate', 'with the key it publishes (revision 3, rebuilt)');
  dev.server.close();
  { const G3 = H.loadGame({ html: path.join(SB, 'index.html'), expose: ['CMPFS'] }), q = G3.CMPFS.find(p => p.id === 'test_corner'); ok(q && q.off && q.items.length === 2, 'after the rebuild the official prefab is among the ready-made prefabs'); }
  // ----- the developer panel in the game: only with the helper -----
  const errs2 = H.runSuite(`
  {const T=(c,m)=>__zdOk(c,m);globalThis.__zdB=(async()=>{
   await psOpen();T(psDevTop(PST)==''&&psDevList(PST)=='','without the helper Prop Studio shows no developer tools');psClose();
   ZDDEV={token:'t0123456789',api:'/api/'};let last=null;fetch=async(u,o)=>{last={u,o};const b=JSON.parse(o.body);return{status:200,json:async()=>({ok:true,file:'src/props/overrides/couch.json',rev:2,def:b.def})}};
   await psOpen();T(/PUBLISH AS OFFICIAL/.test(psDevTop(PST))&&/EDIT A BUILT-IN PROP/.test(psDevList(PST)),'with the helper: PUBLISH AS OFFICIAL and EDIT A BUILT-IN PROP');
   await psOpen('couch',{edit:1});T(PST.kind=='override'&&PST.def.kind=='couch'&&/PUBLISH/.test(psDevTop(PST)),'EDIT OFFICIAL PROP opens the built-in couch itself');
   PST.def.shots='over';{const d=psDef();T(d.shots=='over'&&!('name' in d)&&!('lights' in d)&&!('model' in d)&&!('foot' in d),'an edit of a built-in prop holds only what changed')}await ppPublish();T(last&&/props\\/publish$/.test(last.u)&&last.o.headers['X-ZD-Token']=='t0123456789'&&JSON.parse(last.o.body).def.kind=='couch'&&!JSON.parse(last.o.body).def.art,'PUBLISH sends the edit (settings only: the picture wasn\\'t changed), with the key');
   T(cmOB('couch').cf==2&&PROV.couch,'the edit applies in the game straight away');prUnoverride('couch');psClose()
  })().catch(e=>T(0,'the developer panel: '+(e&&e.stack||e)))}
  `, { html: path.join(ROOT, 'index.html') });
  await global.__zdB;
  ok(!errs2 || !errs2.length, 'the developer panel runs without errors ' + (errs2 || []).slice(0, 2).join(' '));
  // ----- the public build: Prop Studio for players, no publishing -----
  const pub = require(path.join(ROOT, 'tools', 'build.js')).build({ public: true });
  ok(/function psOpen/.test(pub) && /function prVal/.test(pub), 'the public build has Prop Studio and the prop registry');
  ok(!/function ppPublish|props\/publish|function psDevEdit/.test(pub), 'the public build has no official prop publishing in it');
} catch (e) { ok(false, 'the suite crashed: ' + (e && e.stack || e)) }
finally { try { fs.rmSync(SB, { recursive: true, force: true }) } catch (e) {} }
done();
})();
