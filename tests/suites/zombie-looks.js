// Zombie looks (chars/zombie-looks.js, chars/zombie-parts.js): zombies built from parts and baked once.
// Checks that looks are dealt by seed (the same seed, the same zombies), vary inside a wave, bake into complete frames
// in every direction, leave the zombie's game numbers alone, and that the old sprites still work when switched back.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
setGM('f');mapId=0;sel=0;start();BRK=null;
{
 // dealing: Walkers get a look, other types don't
 const z=mk(0,P.x+80,P.y),r=mk(1,P.x+80,P.y);
 ok(z.lk!=null&&ZLLOOK[z.lk],'a new Walker gets a look ('+z.lk+')');
 ok(r.lk==null,'types without looks yet (Runner) keep the old sprite');
 // the same seed and wave give the same list; another seed another one
 ZLSEED=12345;ZLW=null;const a=zlWave(0).looks.slice();ZLW=null;const b=zlWave(0).looks.slice();ZLSEED=999;ZLW=null;const c=zlWave(0).looks.slice();
 ok(a.join()==b.join(),'the same seed gives the same looks (every player sees the same zombies)');
 ok(a.join()!=c.join(),'another run seed gives other looks');
 ok(new Set(a).size==a.length&&a.length==ZLN,'a wave deals '+ZLN+' different looks');
 // the deck: no look twice in a row, every look used before any repeats
 ZLSEED=12345;ZLW=null;const seen=[];for(let i=0;i<ZLN;i++)seen.push(zlDeal(0));
 ok(new Set(seen).size==ZLN,'the first '+ZLN+' Walkers of a wave all look different');
 // game numbers untouched
 const z2=mk(0,0,0),hp0=ZT[0].hp*zHpK(wave)*(S.df?1.8:1)*ZMP();ok(Math.abs(z2.hp-hp0)<1e-9&&ZT[0].r==8&&Object.keys(z2).sort().join()=='hp,k,kx,ky,lk,m0,spm,t,x,y','a look adds only z.lk: no health, size or speed change');
 // baking: every direction and frame has a figure standing on the feet row
 const L=ZLLOOK[a[0]],E=zlBake(L);let empty=0,feet=0;
 for(let r=0;r<ZLD5.length;r++)for(let c=0;c<ZLCOLS;c++){let n=0,low=0;for(let y=0;y<ZLCH;y++)for(let x=0;x<ZLCW;x++){const i=((r*ZLCH+y)*E.buf.w+c*ZLCW+x)*4;if(E.buf.d[i+3]){n++;if(y>=41)low++}}if(n<300)empty++;if(!low)feet++}
 ok(!empty,'every baked frame (5 directions x '+ZLCOLS+') has a whole figure');
 ok(!feet,'every frame stands on the ground row');
 // no gaps between head and torso or torso and legs: the middle column is solid from the chin to the belt
 let gap=0;for(let r=0;r<ZLD5.length;r++)for(let c=0;c<ZLCOLS;c++)for(let y=15;y<=30;y++){let any=0;for(let x=12;x<=20;x++){const i=((r*ZLCH+y)*E.buf.w+c*ZLCW+x)*4;if(E.buf.d[i+3])any=1}if(!any)gap++}
 ok(!gap,'no see-through gap between head, torso and legs in any frame');
 // bake time
 const t0=Date.now();for(let i=0;i<3;i++)zlBake(ZLLOOK[a[i+1]]);const ms=(Date.now()-t0)/3;
 ok(ms<120,'a look bakes in '+ms.toFixed(1)+' ms (headless)');
 // the switch back to the old sprites
 S.dev=1;S.dt={zold:1};ok(zlFr(z,ZT[0])==null,'"Old zombie looks" draws the old sprite');S.dt={};S.dev=0;
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
