// The shared pixel editor (editor/pixel/): the document and its exact-pixel tools, selections down to one pixel, the floating
// selection (move by one pixel, resize, turn, flip), copy and paste, undo and redo, revert, colours, drafts and recovery,
// and the Sprite Editor's atlas cutting (editor/sprite-editor.js). The screen itself is checked in a real browser.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const fails = []; let n = 0;
global.__zdOk = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
(async () => {
try {
  H.runSuite(`
boot();
globalThis.__zdW=(async()=>{
const ok=(c,m)=>__zdOk(c,m),J=JSON.stringify;
const mk=()=>{const F=[];for(let f=0;f<4;f++){const b=peBuf(8,6);for(let y=1;y<5;y++)for(let x=2;x<6;x++)pePut(b,x,y,[10*f+x,20+y,30,255]);F.push(b)}return peDoc({id:'t:doc',title:'Test',w:8,h:6,frames:F,strips:[{n:'A',f:[0,1]},{n:'B',f:[2,3]}]})};
// ----- exact pixels -----
{const D=mk(),b=peFrame(D);
ok(D.orig.length==4&&D.orig[0]!==D.frames[0]&&peSame(D.orig[0],D.frames[0]),'a document keeps its own copy of the original');
peEdit(D,'Pencil',null,()=>peDot(D,0,0,[1,2,3,255],1));
ok(J(peGet(b,0,0))=='[1,2,3,255]'&&peChanged(D,[0])==1&&peChanged(D,[0,1,2,3])==1,'a size-1 pencil dot changes exactly one pixel of one frame');
peEdit(D,'Pencil',null,()=>peDot(D,1,0,[9,8,7,128],1));
ok(J(peGet(b,1,0))=='[9,8,7,128]','a see-through colour lands exactly as given (no blending)');
peEdit(D,'Eraser',null,()=>peDot(D,2,1,[0,0,0,0],1));
ok(J(peGet(b,2,1))=='[0,0,0,0]'&&peGet(b,3,1)[3]==255,'the eraser clears one pixel and leaves its neighbours');
peEdit(D,'Pencil',null,()=>peDot(D,4,3,[200,0,0,255],3));
ok([3,4,5].every(x=>[2,3,4].every(y=>peGet(b,x,y)[0]==200))&&peGet(b,2,3)[0]!=200&&peGet(b,6,3)[0]!=200,'a size-3 brush paints 3 × 3 round the pointer');
peEdit(D,'Pencil',null,()=>peStroke(D,0,5,7,5,[5,5,5,255],1));
ok([0,1,2,3,4,5,6,7].every(x=>peGet(b,x,5)[0]==5),'a fast drag leaves no gaps');
ok(D.undo.length==5&&peDirty(D),'each edit is one undo step');
for(let i=0;i<5;i++)peUndo(D);ok(peSame(D.frames[0],D.orig[0])&&!peDirty(D)&&D.redo.length==5,'undoing them all gives back the original, pixel for pixel');
for(let i=0;i<5;i++)peRedo(D);ok(peGet(b,0,5)[0]==5&&peGet(b,4,3)[0]==200,'and redo puts them back');
ok(!peEdit(D,'Nothing',null,()=>{}),'an edit that changes nothing is not an undo step');}
// ----- fill, swap colour, outline, revert -----
{const D=mk(),b=peFrame(D);peEdit(D,'x',null,()=>{for(let y=1;y<5;y++)for(let x=2;x<6;x++)pePut(b,x,y,[50,50,50,255]);pePut(b,3,2,[9,9,9,255])});
let k=0;peEdit(D,'Fill',null,()=>{k=peFill(D,2,1,[1,1,1,255])});ok(k==15&&peGet(b,3,2)[0]==9&&peGet(b,0,0)[3]==0,'fill covers the touching pixels of the same colour only ('+k+')');
peEdit(D,'Fill',null,()=>{k=peFill(D,0,0,[7,7,7,255])});ok(k==8*6-16,'filling the empty area fills all of it and nothing else');
const D2=mk();let r=0;peEdit(D2,'Swap',[0,1,2,3],()=>{r=peReplace(D2,[0,1,2,3],[2,21,30,255],[99,99,99,255])});
ok(r==1&&J(peGet(D2.frames[0],2,1))=='[99,99,99,255]'&&peChanged(D2,[1,2,3])==0,'swap colour changes only pixels of exactly that colour');
peUndo(D2);ok(peChanged(D2,[0,1,2,3])==0,'and it is one undo step across frames');
const D3=mk();let o=0;peEdit(D3,'Outline',null,()=>{o=peOutline(D3,[0,0,0,255])});ok(o==16&&peGet(D3.frames[0],1,1)[3]==255&&peGet(D3.frames[0],0,0)[3]==0,'outline draws one pixel round the drawing (16 pixels, no corners)');
peSelRect(D3,0,0,3,5);let rv=0;peEdit(D3,'Revert selection',null,()=>{rv=peRevert(D3,[0],1)});ok(rv>0&&peGet(D3.frames[0],1,1)[3]==0&&peGet(D3.frames[0],6,2)[3]==255,'revert selection puts back only the selected pixels');
D3.sel=null;peEdit(D3,'Revert frame',null,()=>peRevert(D3,[0]));ok(peSame(D3.frames[0],D3.orig[0]),'revert frame puts the whole frame back');}
// ----- selections -----
{const D=mk();peSelRect(D,3,2,3,2);ok(D.sel.n==1&&D.sel.x0==3&&D.sel.y0==2,'a one-pixel selection is allowed');
peSelRect(D,5,4,2,1);ok(D.sel.n==16&&D.sel.x0==2&&D.sel.x1==5,'a box dragged backwards selects the same pixels');
peSelRect(D,0,0,0,0,'add');ok(D.sel.n==17,'Shift adds to the selection');peSelRect(D,2,1,2,1,'sub');ok(D.sel.n==16&&!D.sel.m[1*8+2],'Alt takes away from it');
peSelPath(D,[[1,1],[5,1],[5,4],[1,4]]);ok(D.sel.n==20&&D.sel.m[2*8+3]==1,'a freehand loop selects its edge and everything inside');
peSelPath(D,[[4,3]]);ok(D.sel.n==1,'a freehand click selects one pixel');
peEdit(D,'Pencil',null,()=>{peDot(D,4,3,[1,1,1,255],1);peDot(D,0,0,[1,1,1,255],1)});ok(peGet(peFrame(D),4,3)[0]==1&&peGet(peFrame(D),0,0)[3]==0,'drawing stays inside the selection');
peSelAll(D);ok(D.sel.n==48,'select all');peSelNone(D);ok(!D.sel,'deselect');}
// ----- moving, resizing, turning, flipping -----
{const D=mk(),b=peFrame(D),row=y=>J([0,1,2,3,4,5,6,7].map(x=>peGet(b,x,y)));
peSelRect(D,2,1,3,2);const r1=row(1);peLift(D,'Move');peFloatMove(D,1,0);
ok(D.fl.x==3&&J(peGet(b,3,1))==J([2,21,30,255])&&J(peGet(b,4,1))==J([3,21,30,255])&&J(peGet(b,5,1))==J([5,21,30,255])&&peGet(b,2,1)[3]==0,'moving a selection by one moves its pixels exactly one pixel and leaves a gap behind');
ok(D.undo.length==0,'nothing is final until it is put down');
peFloatMove(D,-1,0);peDrop(D);ok(row(1)==r1&&D.undo.length==0,'moved one pixel and back is no change at all');
peSelRect(D,2,1,3,2);peLift(D);peFloatMove(D,0,-1);peDrop(D);ok(D.undo.length==1&&peGet(b,2,0)[3]==255&&D.sel&&D.sel.y0==0&&D.sel.n==4,'putting it down is one undo step and the selection follows the pixels');
peUndo(D);ok(peSame(b,D.orig[0]),'undo puts the moved part back');
peSelRect(D,2,1,3,2);peLift(D);peFloatMove(D,-3,0);ok(D.fl.x==-1,'a part can hang off the edge while it is being moved');peFloatMove(D,3,0);peDrop(D);ok(peSame(b,D.orig[0]),'and comes back whole');
peSelRect(D,2,1,3,2);peLift(D);peFloatMove(D,2,2);peFloatCancel(D);ok(peSame(b,D.orig[0])&&!D.fl,'Esc puts a moved part back where it was');
peSelRect(D,2,1,3,1);peLift(D);peFloatFlip(D,1);peDrop(D);ok(J(peGet(b,2,1))==J([3,21,30,255])&&J(peGet(b,3,1))==J([2,21,30,255]),'flip left-right swaps the pixels');peUndo(D);
peSelRect(D,2,1,5,1);peLift(D);peFloatRot(D,90);ok(D.fl.out.w==1&&D.fl.out.h==4,'a quarter turn is exact (4 × 1 becomes 1 × 4)');peFloatRot(D,360);peDrop(D);ok(peSame(b,D.orig[0]),'a full turn is no change');
peSelRect(D,2,1,3,2);peLift(D);peFloatSize(D,2,1,4,4);ok(D.fl.out.w==4&&D.fl.out.h==4&&J(peGet(b,2,1))==J(peGet(b,3,1))&&J(peGet(b,2,1))==J([2,21,30,255]),'doubling the size doubles every pixel (no smoothing, no new colours)');peFloatCancel(D);
peSelRect(D,2,1,5,4);peLift(D);peFloatRot(D,17);const cols=new Set();for(let i=0;i<D.fl.out.d.length;i+=4)if(D.fl.out.d[i+3])cols.add(D.fl.out.d.slice(i,i+4).join());const orig=new Set();for(let i=0;i<D.orig[0].d.length;i+=4)if(D.orig[0].d[i+3])orig.add(D.orig[0].d.slice(i,i+4).join());
ok([...cols].every(c=>orig.has(c))&&cols.size>4,'a turn by 17 degrees uses only colours that were already there');peFloatCancel(D);
ok(!peLift(peDoc({id:'e',w:4,h:4,frames:[peBuf(4,4)]})),'an empty frame has nothing to move');
const D5=mk();peLift(D5);peFloatMove(D5,0,-1);peDrop(D5);ok(peGet(D5.frames[0],2,0)[3]==255&&peGet(D5.frames[0],2,4)[3]==0,'with nothing selected, the whole drawing moves by one pixel');}
// ----- copy, cut, paste -----
{const D=mk();peSelRect(D,2,1,3,2);peCopySel(D);D.fi=1;const F=pePaste(D);ok(F&&F.x==2&&F.y==1&&F.f==1,'paste lands in the other frame at the place it was copied from');peDrop(D);
ok(J(peGet(D.frames[1],2,1))==J([2,21,30,255])&&J(peGet(D.frames[1],4,1))==J([14,21,30,255]),'and replaces exactly those pixels');
D.fi=0;peSelRect(D,4,3,5,4);peCut(D);ok(peGet(D.frames[0],4,3)[3]==0&&D.undo[D.undo.length-1].n=='Cut','cut removes the pixels as one undo step');
peFrameCopy(D,2,3,1);ok(J(peGet(D.frames[3],5,1))==J(peGet(D.frames[2],2,1)),'a whole frame can be copied onto another, mirrored');}
// ----- colours -----
{ok(peHex([118,70,43,255])=='#76462B'&&peHex([1,2,3,128])=='#01020380','HEX with opacity');
ok(J(peParse('#76462b'))=='[118,70,43,255]'&&J(peParse('76462B80'))=='[118,70,43,128]'&&J(peParse('#fa0'))=='[255,170,0,255]'&&J(peParse('10, 20, 30'))=='[10,20,30,255]'&&peParse('#12')===null&&peParse('300,0,0')===null,'colours can be typed as HEX or R, G, B; nonsense is refused');
let bad=0;for(const c of [[118,70,43],[0,0,0],[255,255,255],[12,200,99],[50,68,98]]){const h=peRGB2HSV(...c),r=peHSV2RGB(...h);if(J(r)!=J(c))bad++}ok(!bad,'hue, saturation and brightness convert back to the same colour');
peSetColor([50,68,98,200]);ok(J(PEC.c)=='[50,68,98,200]','a picked colour is kept byte for byte, opacity included');
const p0=PEC.c;peSetHSV(120,.5,.5);peSetHSV(121,.5,.5);peSetHSV(122,.5,.5);ok(J(PEC.prev)==J(p0),'dragging a slider keeps the colour before as the one to switch back to');
peSwapColor();ok(J(PEC.c)==J(p0),'X switches back to the colour used before');
peSetColor([10,10,10,255]);peSetHSV(200,0,.5);ok(PEC.hsv[0]==200,'the hue is remembered while the colour is grey');
const D=mk(),P=pePalette(D.frames);ok(P.length==64&&P.every(c=>c[4]==1),'the palette lists every colour in the picture with how many pixels use it ('+P.length+')');
peUsed([1,1,1,255]);peUsed([2,2,2,255]);peUsed([1,1,1,255]);ok(peHex(PEC.recent[0])=='#010101'&&PEC.recent.filter(c=>peHex(c)=='#010101').length==1,'recent colours: newest first, no repeats');
PEC.fav=[];ok(peFavAdd([5,6,7,255])&&!peFavAdd([5,6,7,255])&&peFavs().length==1,'favourites keep a colour once');peFavDel([5,6,7,255]);ok(!peFavs().length,'and can be removed');}
// ----- preview clock -----
{ok(pePvIndex(0,10,8)==0&&pePvIndex(.35,10,8)==3&&pePvIndex(.85,10,8)==0&&pePvIndex(-.05,10,8)==7,'the preview picks its frame from its own clock');
const D=mk(),E={D,host:{},pv:{anim:0,lock:1,si:0}};D.si=1;ok(J(pePvFrames(E).f)=='[2,3]','it follows the strip being edited');E.pv.lock=0;ok(J(pePvFrames(E).f)=='[0,1]','or its own when unlocked');}
// ----- drafts and recovery -----
{const D=mk();peEdit(D,'Pencil',null,()=>peDot(D,0,0,[1,2,3,255],1));D.fi=2;peEdit(D,'Pencil',null,()=>peDot(D,7,5,[4,5,6,77],1));
const pk=peDraftPack(D);ok(pk.ch.length==2&&pk.ch[0][0]==0&&pk.ch[1][0]==2,'a draft holds only the frames that changed');
ok(await peDraftSave(D)==2&&!peDirty(D),'SAVE DRAFT stores it and clears the unsaved mark');
const g=await peDraftLoad('t:doc');ok(g.draft&&!g.rec,'the draft is on the device');
const D2=mk();ok(peDraftApply(D2,g.draft)==2&&J(peGet(D2.frames[0],0,0))=='[1,2,3,255]'&&J(peGet(D2.frames[2],7,5))=='[4,5,6,77]'&&peSame(D2.orig[0],mk().frames[0]),'opening again gives the original plus the draft, with the original untouched');
ok(peDraftApply(peDoc({id:'t:doc',w:9,h:6,frames:[peBuf(9,6)]}),g.draft)==0,'a draft for another frame size is not applied');
peEdit(D2,'Pencil',null,()=>peDot(D2,1,1,[8,8,8,255],1));await peRecWrite(D2);let g2=await peDraftLoad('t:doc');{const D4=mk();ok(g2.rec&&g2.rec.ch.length==2&&peDraftApply(D4,g2.rec)==2&&J(peGet(D4.frames[0],1,1))=='[8,8,8,255]','unsaved work is kept as a recovery copy')}
peUndo(D2);D2.mark=0;await peRecWrite(D2);g2=await peDraftLoad('t:doc');ok(!g2.rec,'and the recovery copy goes once nothing is unsaved');
const D3=mk();await peDraftSave(D3);g2=await peDraftLoad('t:doc');ok(!g2.draft,'saving the untouched original keeps no draft');}
// ----- the Sprite Editor's atlas -----
{const j=CRDEF.dave.j,W=j.cell[0]*(j.idle+j.walk),Hh=j.cell[1]*j.dirs,px=peBuf(W,Hh);for(let i=0;i<px.d.length;i+=4){px.d[i]=i%251;px.d[i+1]=(i>>3)%241;px.d[i+2]=7;px.d[i+3]=i%5?255:0}
const F=seAtlasCut(px,j);ok(F.length==80&&F[0].w==32&&F[0].h==46,'Dave\\'s atlas cuts into 80 frames of 32 × 46');
ok(peSame(seAtlasJoin(F,j),px),'cut and joined again, the atlas is identical');
const Hh2=seHost('dave',px);ok(Hh2.doc.strips.length==8&&Hh2.doc.strips[4].n=='West'&&J(Hh2.doc.strips[4].f)==J([40,41,42,43,44,45,46,47,48,49])&&Hh2.doc.label(42)=='Walk 1'&&Hh2.doc.label(41)=='Stand 2','rows are the eight directions (row 5 is West); columns are 2 standing and 8 walking frames');
ok(Hh2.dirs.W==4&&Hh2.dirs.E==0&&Hh2.dirs.S==2&&Hh2.dirs.N==6,'the compass points at the right rows');
ok(J(CRDEF.dave.j.dir.map(d=>Math.round(d.th*4/Math.PI)))=='[0,1,2,3,4,5,6,7]','which matches the order the game draws them in');
const A=Hh2.anims[0];ok(A.n=='Walk'&&A.frames(peDoc(Hh2.doc),4).length==8&&Math.abs(A.fps({host:Hh2})-8*115*CH[0].sp/CRCYC[0])<.01,'the walk plays its 8 frames at the speed the game walks ('+A.fps({host:Hh2}).toFixed(1)+' a second for Dave)');
const pj=CRDEF.penny.j,Pp=seAtlasCut(peBuf(pj.cell[0]*10,pj.cell[1]*8),pj);ok(Pp[0].w==44,'cell size comes from each character (Penny is 44 wide)');
ok(Object.keys(CRDEF).every(id=>{const q=CRDEF[id].j;return q.cell&&q.cell.length==2&&seCols(q)>0}),'every character has what the editor needs to open it');
ok(wsChars().length==Object.keys(CRDEF).length,'the Workshop lists every character');}
// ----- reordering, see-through frames -----
{const D=mk(),a0=J([...D.frames[0].d]),a1=J([...D.frames[1].d]);ok(peFrameSwap(D,0,1)&&J([...D.frames[0].d])==a1&&J([...D.frames[1].d])==a0&&D.undo.length==1,'two frames swap places as one undo step');peUndo(D);ok(J([...D.frames[0].d])==a0,'and undo swaps them back');
const t=peTintBuf(D.frames[0],[255,0,0],.5);ok(t!==D.frames[0]&&t.d[(1*8+2)*4]>D.frames[0].d[(1*8+2)*4]&&t.d[(1*8+2)*4+3]==255&&t.d[3]==0&&J([...D.frames[0].d])==a0,'a tinted copy leaves the frame itself alone');
const E={D,host:{},on:{prev:1,next:0,orig:0,ap:60,an:60,ao:60,tint:0,front:0}};D.fi=0;D.si=0;ok(peNeighbour(E,-1)==1&&peNeighbour(E,1)==1,'the frame before the first is the last of its strip (it wraps)');
let L=peOnion(E);ok(L.length==1&&L[0].b===D.frames[1]&&L[0].a==.6,'see-through previous frame: that frame at the chosen strength');
E.on.next=1;E.on.orig=1;L=peOnion(E);ok(L.length==3&&L[0].b===D.orig[0],'previous, next and the original can all show at once');
E.on.tint=1;L=peOnion(E);ok(L[1].b!==D.frames[1]&&L[0].b===D.orig[0],'tinting colours the neighbours, not the original');
E.on.prev=E.on.next=E.on.orig=0;ok(peOnion(E).length==0,'and none when they are off');}
// ----- side by side: what shows beside the frame being edited -----
{const D=mk(),big=peBuf(4,2);pePut(big,1,1,[9,8,7,255]);let got=null;const E={D,host:{beside:()=>[{g:'Others',items:[{k:'a',n:'Small one',buf:()=>big},{k:'b',n:'Far one',buf:()=>new Promise(r=>{got=r})}]}]},bs:{on:1,src:'next'}};D.fi=2;D.si=1;
let w=peBsWhat(E);ok(w.f==3&&w.b===D.frames[3]&&w.n=='B · 2'.replace('2',D.label(3))&&w.dx==0&&w.dy==0,'beside by default: the next frame of the strip ('+w.n+')');
E.bs.src='prev';ok(peBsWhat(E).f==3,'previous wraps within the strip');D.fi=3;ok(peBsWhat(E).f==2,'and follows the frame being edited');
E.bs.src='f:0';ok(peBsWhat(E).f==0&&peBsWhat(E).n=='A · '+D.label(0),'a pinned frame of another strip, named with its strip');
E.bs.src='orig';peEdit(D,'Pencil',null,()=>peDot(D,0,0,[1,1,1,255],1));w=peBsWhat(E);ok(w.orig&&w.b===D.orig[3]&&w.f<0,'this frame as it was');
E.bs.src='f:99';ok(peBsWhat(E).orig,'a frame that is not there: the original instead');
E.bs.src='h:a';E.bs.hk=null;w=peBsWhat(E);ok(w.n=='Small one'&&w.b===big&&w.dx==2&&w.dy==2&&J(peGet(w.b,1,1))=='[9,8,7,255]','a picture the host offers, centred on the frame (smaller: moved 2, 2)');
E.bs.src='h:b';E.bs.hk=null;PED=E;w=peBsWhat(E);ok(/loading/.test(w.n)&&w.b.w==8,'one that takes a moment says it is loading');got(null);for(let i=0;i<4;i++)await null;ok(/could not be read/.test(peBsWhat(E).n),'and says so when it cannot be read');PED=null;
const one={D:peDoc({id:'t:one',w:4,h:4,frames:[peBuf(4,4)]}),host:{},bs:{on:1,src:'next'}};ok(peBsWhat(one).orig,'one picture only: beside it, the picture as it was');}
ok(wsUnsaved().length==0,'nothing open, nothing unsaved');
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
})();
`, { html, quiet: false });
  await global.__zdW;
} catch (e) { global.__zdOk(false, 'the suite crashed: ' + (e && e.stack || e)) }
console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0);
})();
