// Zombie look pools (chars/zombie-pools.js): the map file's "zombieLooks" and a spawn zone's "looks", ZAP1- codes,
// presets, the women's share and colour variety, and which pool a new zombie is dealt from.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.dev=1;
{
 // cleaning a spec
 const c1=zlSpecClean({preset:'hospital',groups:[{n:'Staff',w:3,out:{f_c:1,'bad id!':2,m_zz:1}}],women:.7,variety:.5,big:{big_m_a:2}});
 ok(c1.spec&&c1.spec.preset=='hospital'&&c1.spec.groups[0].out.f_c==1&&!('bad id!' in c1.spec.groups[0].out)&&c1.spec.women==.7&&c1.spec.variety==.5,'a spec is cleaned: bad ids dropped, numbers kept');
 ok(c1.spec.groups[0].out.m_zz==1&&c1.warn.some(w=>/unknown outfit/.test(w)),'an unknown outfit is kept (a newer game may know it) with a warning');
 const c2=zlSpecClean({women:'lots',variety:7,groups:'x'});ok(c2.warn.some(w=>/women/.test(w))&&c2.spec.variety==1,'bad numbers warn or are clamped');
 ok(zlSpecClean(null).spec===null&&zlSpecClean([1]).spec===null,'nothing usable gives no spec');
 // codes
 const code=zlCode(c1.spec);ok(/^ZAP1-/.test(code),'a share code starts with ZAP1-');
 const back=zlUncode(code);ok(JSON.stringify(back.spec)==JSON.stringify(c1.spec),'a code reads back to the same spec');
 ok(zlUncode('ZDB1-abc').spec===null&&zlUncode('ZAP1-!!!').spec===null&&zlUncode('ZAP1-'+btoa('{nope')).warn.length,'other codes and damaged ones are refused');
 // women and colour variety
 const rnd=zlRng(7),PW=zlResolve({preset:'suburb',women:1},'suburb');let all=1;for(let i=0;i<40;i++)if(zlMake(rnd,PW,0).sex!='f')all=0;ok(all,'women 100%: only women');
 const PM=zlResolve({preset:'suburb',women:0},'suburb');all=1;for(let i=0;i<40;i++)if(zlMake(rnd,PM,0).sex=='f')all=0;ok(all,'women 0%: only men');
 const PV=zlResolve({groups:[{n:'A',w:1,out:{m_a:1}}],variety:0},'suburb'),tops=new Set();for(let i=0;i<40;i++)tops.add(zlMake(rnd,PV,0).topC);
 const PV1=zlResolve({groups:[{n:'A',w:1,out:{m_a:1}}],variety:1},'suburb'),tops1=new Set();for(let i=0;i<60;i++)tops1.add(zlMake(rnd,PV1,0).topC);
 ok(tops.size==1&&tops1.size>2,'colour variety 0% uses one shirt colour, 100% all of them ('+tops1.size+')');
 const PB=zlResolve({big:{big_f_a:1}},'suburb');all=1;for(let i=0;i<20;i++)if(zlMake(rnd,PB,2).out!='big_f_a')all=0;ok(all,'the Brutes can have their own outfits');
 all=1;for(let i=0;i<20;i++)if(!/^split_/.test(zlMake(rnd,PB,4).out))all=0;ok(all,'Splitters keep their own');
 const P0=zlResolve(null,'suburb'),ra=zlRng(5),rb=zlRng(5);let same=1;for(let i=0;i<30;i++)if(zlKey(zlMake(ra,P0,0))!=zlKey(zlMake(rb,'suburb',0)))same=0;ok(same,'no mix: exactly the looks of before (old maps unchanged)');
 // presets
 const id=zlPresetSave('Lab test mix',{preset:'hospital',women:.2});ok(id&&S.zap[id]&&zlPresets().some(p=>p.id==id&&p.own),'a mix saves as the player\\'s own preset');
 ok(zlPresetSpec(id).women==.2&&zlPresetSpec('suburb').groups.length==ZLPOOL.suburb.groups.length,'a preset gives its spec back');
 const PP=zlResolve({preset:id},'suburb');ok(PP.groups.some(g=>g.out.f_c),'a map using the preset gets its outfits');
 zlPresetDel(id);ok(!S.zap[id]&&!zlPresets().some(p=>p.id==id),'and it can be deleted');
 // the map file and spawn zones
 const j=JSON.parse(JSON.stringify(TRMAP));j.zombieLooks={preset:'suburb',women:1};
 j.zombieSpawns={points:[],zones:[{x:100,y:100,w:200,h:200,looks:{groups:[{n:'Men',w:1,out:{m_b:1}}]}},{x:500,y:100,w:100,h:100}]};
 const rd=cmRead(JSON.stringify(j));ok(rd.doc&&rd.doc.zl&&rd.doc.zl.women==1&&rd.doc.zones[0].zl&&!rd.doc.zones[1].zl,'a map file reads its zombie mix and a zone its own');
 const w=cmWrite(rd.doc);ok(w.zombieLooks&&w.zombieLooks.women==1&&w.zombieSpawns.zones[0].looks&&!w.zombieSpawns.zones[1].looks,'and writes them back');
 const rd2=cmRead(JSON.stringify(w));ok(JSON.stringify(rd2.doc.zl)==JSON.stringify(rd.doc.zl)&&JSON.stringify(rd2.doc.zones[0].zl)==JSON.stringify(rd.doc.zones[0].zl),'saving and loading keeps them the same');
 const old=JSON.parse(JSON.stringify(TRMAP));delete old.zombieLooks;const ro=cmRead(JSON.stringify(old));ok(ro.doc&&!ro.doc.zl&&!('zombieLooks' in cmWrite(ro.doc)),'a map without them loads and saves unchanged');
 const rb2=cmRead(JSON.stringify(Object.assign({},TRMAP,{zombieLooks:'hmm'})));ok(rb2.doc&&rb2.warnings.some(m=>/zombieLooks/.test(m)),'a broken mix is a warning, never an error');
 // dealing: the zone's pool inside it, the map's outside
 const HS0=HS;HS=Object.assign({},HS0,{zlk:rd.doc.zl,ZLZ:[{id:'zz',r:[100,100,300,300],zl:rd.doc.zones[0].zl}]});ZLW=null;
 let inZ=1,outZ=1;for(let i=0;i<24;i++){if(ZLLOOK[zlDeal(0,200,200)].out!='m_b')inZ=0;if(ZLLOOK[zlDeal(0,50,50)].sex!='f')outZ=0}
 ok(inZ&&outZ,'zombies from the zone wear its mix, the rest the map\\'s');
 const z=mk(0,150,150);ok(ZLLOOK[z.lk].out=='m_b','a zombie made in the zone is dealt from it');
 ZLW=null;const a1=[];for(let i=0;i<6;i++)a1.push(zlDeal(0,200,200));ZLW=null;const a2=[];for(let i=0;i<6;i++)a2.push(zlDeal(0,200,200));ok(a1.join()==a2.join(),'zone looks come from the run seed too (the same in every player\\'s game)');
 HS=HS0;ZLW=null;
}
// the Map Workshop: the Zombie mix section of the Map panel and of a selected spawn zone
{
 const d=cmNew({name:'Mix test',w:40,h:30});edOpen(d,'saved');ED.sel=[];
 ok(/Zombie mix/.test(edMapHTML())&&/Default \\(Suburb\\)/.test(edMapHTML()),'the Map panel has a Zombie mix section');
 edZlField('zlp:m',{value:'hospital'},1);ok(ED.d.zl&&ED.d.zl.preset=='hospital','picking a preset sets the map\\'s mix');
 edUndo();ok(!ED.d.zl,'one undo step takes it back');edRedo();ok(ED.d.zl&&ED.d.zl.preset=='hospital','and redo');
 edZlField('zlo:m:0:f_c',{checked:false},1);ok(ED.d.zl.groups&&ED.d.zl.groups[0].out.f_c===0&&ED.d.zl.preset=='hospital','turning an outfit off writes the groups out (weight 0, preset kept)');
 ok(/value=custom selected/.test(edMapHTML()),'an edited mix shows as Custom');
 edZlField('zlg:m:1',{value:'40'},0);ok(ED.d.zl.groups[1].w==65,'dragging a group slider changes nothing until let go');edZlField('zlg:m:1',{value:'40'},1);ok(ED.d.zl.groups[1].w==40,'letting go sets the group weight');
 edZlField('zlwon:m',{checked:true},1);edZlField('zlw:m',{value:'80'},1);ok(ED.d.zl.women==.8,'the share of women');
 edZlField('zlv:m',{value:'50'},1);ok(ED.d.zl.variety==.5,'colour variety');
 edZlField('zlb:m:big_m_a',{checked:false},1);ok(ED.d.zl.big&&ED.d.zl.big.big_m_a===0&&ED.d.zl.big.big_f_a==1,'Brute outfits can be turned off');
 for(const k of Object.keys(ZLBIG.all))if(k!='big_m_a')edZlField('zlb:m:'+k,{checked:false},1);ok(Object.keys(ZLBIG.all).some(k=>ED.d.zl.big[k]>0),'but never all of them');
 const code=zlCode(ED.d.zl);edZlClick('zl:reset:m');ok(!ED.d.zl,'Reset goes back to the default');
 const r=zlUncode(code);edZlSet('m',r.spec,'Paste');ok(ED.d.zl&&ED.d.zl.women==.8&&ED.d.zl.variety==.5,'a copied code pastes back the same mix');
 // a spawn zone of its own
 const zn={id:'zq',x:64,y:64,w:128,h:96,on:true,ly:'spawns'};ED.d.zones.push(zn);ED.sel=[{t:'z',o:zn}];
 ok(/Zombie mix in this zone/.test(edPropsHTML?edPropsHTML():edZlHTML('z'))||/Same as the map/.test(edZlHTML('z')),'a selected zone has its own Zombie mix (Same as the map at first)');
 edZlField('zlp:z',{value:'suburb'},1);ok(zn.zl&&zn.zl.preset=='suburb','the zone can have its own mix');
 edZlField('zlwon:z',{checked:true},1);ok(zn.zl.women==.5&&zn.zl.groups,'and change it on its own');
 const W=cmWrite(ED.d);ok(W.zombieLooks&&W.zombieSpawns.zones.find(z=>z.id=='zq').looks.women==.5,'both are saved in the map file');
 edUndo();edUndo();ok(!zn.zl,'zone changes undo too');
 // the horde preview and saved presets from the editor
 edZlClick('zl:pv:m');ok(ED.zlpv=='m'&&/edzlpv/.test(edMapHTML()),'Preview horde shows the ring of zombies');
 const L=zlPvLooks(zlResolve(ED.d.zl,'suburb'),12,7);ok(L.length==12&&L.some(l=>l.t==2)&&L.some(l=>l.t==1),'the preview horde has Walkers, a Runner and a Brute');
 const cv=document.createElement('canvas');cv.width=300;cv.height=150;let er=null;try{zlPvHorde(cv.getContext('2d'),L,300,150,1.2,1)}catch(e){er=e}ok(!er,'the preview draws ('+(er&&er.message)+')');
 edZlClick('zl:pv:m');ok(!ED.zlpv,'and hides again');
 const n0=Object.keys(S.zap||{}).length,id=zlPresetSave('Workshop test',ED.d.zl);edZlSet('m',{preset:id},'Use');ok(/Workshop test \\(mine\\)/.test(edMapHTML())&&/Delete preset/.test(edMapHTML()),'a saved preset is in the list, and can be deleted');
 zlPresetDel(id);ok(Object.keys(S.zap||{}).length==n0,'deleted');
 edClose?edClose():0;
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
process.exit(errs.length ? 1 : 0);
