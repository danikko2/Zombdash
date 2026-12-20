// Workshop controls: snapping (Shift+S, snap sizes, free placement when off, Ctrl to snap the other way while dragging), precise
// dragging (a click never moves anything; handles don't jump to the pointer), keyboard nudging (1 px, a snap step, 0.1 px), points
// of paths, the road graph and polygon collision shapes (select, Shift+click, a box, drag, nudge, Alt+click and Delete remove,
// double-click adds; undo and redo), polygon collision in the game and in map files, the binding tables every key runs from
// (every key the editor had still does what it did), the Controls panel, and Prop Studio's redo, ground box and lamps.
// (editor/editor-keys.js, editor/points.js, editor/controls.js, editor/prop-studio.js, world/map-schema.js)
const H = require('../../tools/lib/headless');
const fails = []; let n = 0;
const ok = (c, m) => { n++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m) };
global.__zdOk = ok;
(async () => {
try {
  H.runSuite(`
boot();
globalThis.__zdW=(async()=>{
const T=(c,m)=>__zdOk(c,m),J=JSON.stringify,same=(a,b)=>J(a)===J(b);
const SX=(x,y,m)=>Object.assign({button:0,clientX:(x-ED.cam.x)*ED.cam.z,clientY:(y-ED.cam.y)*ED.cam.z,pointerId:1},m||{});
const K=(k,m)=>Object.assign({key:k,target:{},preventDefault(){}},m||{}),KD=(k,m)=>K(k,Object.assign({type:'keydown'},m||{}));
const later=()=>{NOW_+=1000};   // a separate click, not the second half of a double-click
const LAST=()=>EDH.u[EDH.u.length-1];
const click=(x,y,m)=>{later();edDown(SX(x,y,m));edUp(SX(x,y,m))};
const drag=(x0,y0,x1,y1,m)=>{later();edDown(SX(x0,y0,m));edMove(SX((x0+x1)/2,(y0+y1)/2,m));edMove(SX(x1,y1,m));edUp(SX(x1,y1,m))};
// ---------- a map to edit ----------
const d=cmNew({name:'Controls',w:40,h:30});
const road={id:'l1',p:'road',x:64,y:704,pts:[[0,0],[336,-64],[640,0]],w:64};road.ly=cmKindLy('l',road);d.paths.push(road);
const G={id:'g1',f:'roadgraph',x:96,y:896,pts:[[0,0],[400,0],[400,-200]],e:[[0,1],[1,2]]};G.ly=cmKindLy('f',G);d.feats.push(G);
const crate={id:'p1',k:'crate',x:608,y:320,r:0,ly:'env'},bench={id:'p2',k:'bench',x:960,y:320,r:0,ly:'env'};d.obj.push(crate,bench);
edOpen(d,'saved');ED.cam={x:0,y:0,z:1};edTool('select');
// ---------- snapping ----------
T(ED.snap==1&&ED.step==16&&edSnap(101.3)==96&&edSnapS(101.3)==100,'snap starts on at 16 px; collision shapes snap to 4 px');
edKey(K('S',{shiftKey:true}));T(ED.snap==0&&edSnap(101.37)==101.4&&edSnapS(57.84)==57.8,'Shift+S: snap off, and placement is free (to a tenth of a pixel, what a map file keeps)');
edTool('spawn');click(201.37,333.33);{const s=d.spawns[d.spawns.length-1];T(s&&s.x==201.4&&s.y==333.3,'snap off: a spawn point goes exactly where it is clicked ('+(s&&[s.x,s.y])+')')}
edKey(K('S',{shiftKey:true}));T(ED.snap==1,'Shift+S again: snap on');click(201.37,333.33);{const s=d.spawns[d.spawns.length-1];T(s.x==208&&s.y==336,'snap on: on the 16 px grid')}
edKey(K('.'));T(ED.step==32,'. : the next snap size (32)');edKey(K(','));edKey(K(','));T(ED.step==8,', : smaller (8)');
edSnapSize(5);T(ED.step==8,'a snap size that is not offered is ignored');edSnapSize(2);T(ED.step==2&&edShapeStep()==2,'snap 2 px: shapes snap to 2 px too (the snap, at most 4)');
edSnapSize(64);T(edSnap(100)==128&&edShapeStep()==4,'snap 64 px: things snap to 64, shapes stay at 4');for(let i=0;i<9;i++)edKey(K('.'));T(ED.step==64,'. stops at the biggest size');edSnapSize(16);
edTool('spawn');ED.flip=0;later();edDown(SX(201.37,333.33,{ctrlKey:true}));edUp(SX(201.37,333.33));{const s=d.spawns[d.spawns.length-1];T(s.x==201.4&&s.y==333.3,'Ctrl+click while snap is on: placed freely')}
ED.snap=0;later();edDown(SX(201.37,333.33,{metaKey:true}));edUp(SX(201.37,333.33));{const s=d.spawns[d.spawns.length-1];T(s.x==208&&s.y==336,'Cmd (⌘)+click while snap is off: on the grid')}ED.snap=1;
edTool('select');
// ---------- precise dragging ----------
{const x0=crate.x,u0=EDH.u.length;later();edDown(SX(crate.x,crate.y-8));edMove(SX(crate.x+2,crate.y-7));edUp(SX(crate.x+2,crate.y-7));
T(crate.x==x0&&EDH.u.length==u0,'a press that moves 2 screen px is a click: nothing moves, nothing goes into the history')}
ED.snap=0;{const x0=crate.x,y0=crate.y;drag(crate.x,crate.y-8,crate.x+13.7,crate.y-8+5.2);T(crate.x==cmR1(x0+13.7)&&crate.y==cmR1(y0+5.2)&&LAST().n.startsWith('Move'),'snap off: dragging a prop moves it by exactly the pointer (13.7, 5.2 px)');edUndo();T(crate.x==x0&&crate.y==y0,'undo puts it back')}
ED.snap=1;{const x0=crate.x;later();edDown(SX(crate.x,crate.y-8));edMove(SX(crate.x+23.3,crate.y-8,{ctrlKey:true}));T(crate.x==cmR1(x0+23.3),'snap on, Ctrl held while dragging: free');edMove(SX(crate.x+23.3,crate.y-8));edUp(SX(crate.x+23.3,crate.y-8));T(crate.x%16==0,'let go of Ctrl: back on the grid');edUndo()}
// a wall's handle pressed 5 px off: the edge moves with the pointer, it doesn't jump to it
{const w={id:'w1',x:200,y:500,w:160,h:16,s:'brick',ly:'walls'};d.walls.push(w);edChanged();edSelect([{t:'w',o:w}]);ED.snap=0;
later();edDown(SX(360-5,508));edMove(SX(360-5+30,508));edUp(SX(360-5+30,508));T(w.x==200&&w.w==190&&LAST().n=='Resize','a resize handle pressed 5 px off moves by the pointer (width 160 → 190), with no jump');edUndo();T(w.w==160,'undo the resize');ED.snap=1;edSelect([])}
// ---------- keyboard nudging ----------
edSelect([{t:'o',o:crate}]);{const x0=crate.x,y0=crate.y;
edKey(K('ArrowRight'));T(crate.x==x0+1,'arrow: 1 px');edKey(K('ArrowDown',{shiftKey:true}));T(crate.y==y0+16,'Shift+arrow: one snap step (16 px)');
edKey(K('ArrowLeft',{altKey:true}));T(crate.x==cmR1(x0+.9),'Alt+arrow: 0.1 px');edUndo();edUndo();edUndo();T(crate.x==x0&&crate.y==y0,'each nudge is one undo step')}
// ---------- points of a path ----------
edSelect([{t:'l',o:road}]);const PA=()=>edPSabs(edPS());
T(edPS()&&edPS().k=='path'&&edPSsel(edPS()).length==0,'a selected path is a point set, nothing selected yet');
click(400,640);T(same(edPSsel(edPS()),[1]),'click a point: it is selected');
click(704,704,{shiftKey:true});T(same(edPSsel(edPS()),[1,2]),'Shift+click another: both selected');
click(704,704,{shiftKey:true});T(same(edPSsel(edPS()),[1]),'Shift+click it again: taken out');click(704,704,{shiftKey:true});
{const A0=PA();drag(400,640,400,592);const A=PA();T(A[1][1]==592&&A[2][1]==A0[2][1]-48&&A[0][1]==A0[0][1]&&LAST().n=='Move 2 points','dragging one of two selected points moves both (the held one onto the grid)');
edUndo();T(same(PA(),A0),'undo');edRedo();T(PA()[1][1]==592,'redo');edUndo()}
edKey(K('ArrowUp'));T(PA()[1][1]==639&&PA()[2][1]==703&&PA()[0][1]==704,'arrow keys move only the points selected');edUndo();
// a box over points
later();edDown(SX(380,600));edMove(SX(500,700));edUp(SX(500,700));T(same(edPSsel(edPS()),[1])&&ED.sel.length==1&&ED.sel[0].o===road,'a box over points selects them, the path stays selected');
// add and remove
later();edDown(SX(232,672));edUp(SX(232,672));edDown(SX(232,672));edUp(SX(232,672));T(road.pts.length==4&&LAST().n=='Add a point'&&same(edPSsel(edPS()),[1]),'double-click on the line: a point is added there, and selected');
edKey(K('Delete'));T(road.pts.length==3&&LAST().n=='Remove a point'&&ED.sel.length==1,'Delete with a point selected removes the point, not the path');
click(400,640);click(704,704,{shiftKey:true});edKey(K('Backspace'));T(road.pts.length==3&&ED.sel.length==1,'a path keeps at least two points (removing two of three is refused)');
click(400,640,{altKey:true});T(road.pts.length==2,'Alt+click a point removes it');edUndo();T(road.pts.length==3,'undo brings it back');
click(400,640);edKey(K('Escape'));T(edPSsel(edPS()).length==0&&ED.sel.length==1,'Esc: unselects the points first, the path stays selected');
// ---------- points of the road graph ----------
edSelect([{t:'f',o:G}]);T(edPS()&&edPS().k=='graph','the road graph is a point set');
later();edDown(SX(288,896));edUp(SX(288,896));edDown(SX(288,896));edUp(SX(288,896));
T(G.pts.length==4&&same(G.pts[3],[192,0])&&same(G.e,[[0,3],[3,1],[1,2]])&&LAST().n=='Add a point','double-click on a road of the graph: a node is added and the road split in two');
edUndo();T(G.pts.length==3&&same(G.e,[[0,1],[1,2]]),'undo puts the road back whole');edRedo();
click(496,896);edKey(K('ArrowRight',{shiftKey:true}));T(same(G.pts[1],[416,0]),'nudge a node');edUndo();
edKey(K('Delete'));T(G.pts.length==3&&same(G.e,[[0,2]]),'removing a node removes the roads that met there');edUndo();T(G.pts.length==4&&G.e.length==3,'undo');
{const A0=edPSabs(edPS());drag(496,696,528,672);const A=edPSabs(edPS());T(A[2][0]==528&&A[2][1]==672&&same(A[0],A0[0])&&LAST().n=='Move a point','drag a node of the graph')}
// ---------- polygon collision shape ----------
edSelect([{t:'o',o:bench}]);edSetShape(ED.sel,'r');const box=edClone(bench.sh);edSetShape(ED.sel,'p');
T(bench.sh.t=='p'&&same(bench.sh.pts,[[box.x,box.y],[box.x+box.w,box.y],[box.x+box.w,box.y+box.h],[box.x,box.y+box.h]])&&ED.she==1&&LAST().n=='Polygon collision','Polygon: a box shape becomes a polygon on its four corners (shape editing starts)');
T(edPS()&&edPS().k=='poly'&&edShapeHandles(bench).length==0,'while editing it, the polygon is a point set (its points are its handles)');
{const P=bench.sh.pts,ax=bench.x,ay=bench.y,cx=ax+(P[0][0]+P[1][0])/2,cy=ay+P[0][1];later();edDown(SX(cx,cy));edUp(SX(cx,cy));edDown(SX(cx,cy));edUp(SX(cx,cy));T(bench.sh.pts.length==5&&same(edPSsel(edPS()),[1]),'double-click an edge of the polygon: a point is added')}
{const i=1,p=bench.sh.pts[i],x=bench.x+p[0],y=bench.y+p[1];ED.snap=0;drag(x,y,x+3.3,y-20.5);T(same(bench.sh.pts[i],[cmR1(p[0]+3.3),cmR1(p[1]-20.5)])&&LAST().n=='Move a point','drag a point of the polygon (snap off: exactly)');ED.snap=1}
{const u=EDH.u.length;edKey(K('ArrowLeft',{altKey:true}));T(bench.sh.pts[1][0]==cmR1(bench.sh.pts[1][0])&&EDH.u.length==u+1,'Alt+arrow nudges the point selected 0.1 px')}
{const B=cmObjBoxes(bench),inB=(x,y)=>B.some(b=>x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]),p=bench.sh.pts[1];
T(B.length>2&&inB(bench.x+p[0],bench.y+p[1]+3)&&!inB(bench.x+p[0],bench.y+p[1]-6),'the game blocks inside the polygon (its new peak) and not above it ('+B.length+' boxes)')}
{const n0=bench.sh.pts.length;edKey(K('Delete'));T(bench.sh.pts.length==n0-1,'Delete removes the point selected');
edPSset(edPS(),[0]);edKey(K('Delete'));T(bench.sh.pts.length==n0-2&&n0-2==3,'another (down to three)');edPSset(edPS(),[0,1]);edKey(K('Delete'));T(bench.sh.pts.length==3,'a polygon keeps at least three points');
edUndo();edUndo();T(bench.sh.pts.length==n0,'undo both')}
edKey(K('Escape'));{const s0=edClone(bench.sh);edKey(K('ArrowDown'));T(bench.sh.pts.every((p,i)=>p[1]==s0.pts[i][1]+1)&&bench.y==320,'arrows while editing the shape (no point selected) move the whole shape, not the prop');edUndo()}
{const s0=edClone(bench.sh),P=bench.sh.pts,cx=bench.x+(P[0][0]+P[2][0])/2,cy=bench.y+(P[0][1]+P[2][1])/2+2;drag(cx,cy,cx+20,cy);T(bench.sh.pts.every((p,i)=>p[0]==s0.pts[i][0]+20)&&bench.x==960&&!('x' in bench.sh),'drag inside the polygon: the shape moves, the prop stays');edUndo();T(same(bench.sh,s0),'undo')}
// turning
{const s0=edClone(bench.sh);edRotate(90);T(bench.r==90&&bench.sh.pts.every((p,i)=>near(p[0],cmR1(-s0.pts[i][1]))&&near(p[1],cmR1(s0.pts[i][0]))),'turning the prop turns the polygon exactly with it');edUndo();T(same(bench.sh,s0),'undo the turn')}
// circle → polygon, polygon → box, auto
edSetShape(ED.sel,'c');edSetShape(ED.sel,'p');T(bench.sh.pts.length==8,'a circle becomes an eight-point polygon');edSetShape(ED.sel,'r');T(bench.sh.t=='r','back to a box');edSetShape(ED.sel,'p');
// ---------- polygons in map files ----------
{const j=cmWrite(d),pr=j.props.find(p=>p.id=='p2');T(pr.shape.type=='poly'&&pr.shape.points.length==bench.sh.pts.length,'a map file keeps the polygon: {"type":"poly","points":[…]}');
const r=cmRead(J(j));T(r.doc&&!r.errors.length&&same(r.doc.obj.find(o=>o.id=='p2').sh,bench.sh),'and reads it back the same');
const bad=pts=>{const q=JSON.parse(J(j));q.props.find(p=>p.id=='p2').shape={type:'poly',points:pts};return cmRead(J(q)).errors.length>0};
T(bad([[0,0],[10,0]])&&bad([[0,0],[10,0],[20,0]])&&bad([[0,0],['x',1],[3,4]])&&bad(Array.from({length:65},(_,i)=>[Math.cos(i)*20,Math.sin(i)*20])),'a polygon with fewer than 3 points, all in a line, not numbers or over 64 points is refused');
T(!bad(Array.from({length:64},(_,i)=>[Math.cos(i/10)*20,Math.sin(i/10)*20])),'64 points are fine')}
// boxes and circles are written exactly as before
T(same(cmWObj({sh:{t:'r',x:-4,y:-8,w:16,h:8}},{},1).shape,{type:'rect',x:-4,y:-8,w:16,h:8})&&same(cmWObj({sh:{t:'c',x:0,y:-4,r:20}},{},1).shape,{type:'circle',x:0,y:-4,r:20}),'boxes and circles are written as before');
// ---------- the bindings: every key the editor had still does what it did ----------
edSelect([]);ED.she=0;edTool('select');
{const was=[['v'],['b'],['e'],['f'],['u'],['i'],['p'],['w'],['o'],['d'],['a'],['t'],['g'],['s'],['z'],['x'],['k'],['S',{shiftKey:true}],['G',{shiftKey:true}],['C',{shiftKey:true}],['r'],['R',{shiftKey:true}],['['],[']'],['+'],['='],['-'],['_'],['0'],['ArrowLeft'],['ArrowUp',{shiftKey:true}],['Delete'],['Backspace'],['Escape'],[' '],['l'],
 ['z',{ctrlKey:true}],['Z',{ctrlKey:true,shiftKey:true}],['y',{ctrlKey:true}],['c',{ctrlKey:true}],['x',{ctrlKey:true}],['v',{ctrlKey:true}],['d',{ctrlKey:true}],['a',{ctrlKey:true}],['s',{ctrlKey:true}],[']',{ctrlKey:true}],['[',{ctrlKey:true}],['}',{ctrlKey:true,shiftKey:true}],['{',{ctrlKey:true,shiftKey:true}],['z',{metaKey:true}]],miss=[];
 for(const[k,m]of was){const e=K(k,m);if(!edKeyFind(e,false))miss.push(k+(m?J(m):''))}T(!miss.length,'every key the editor had is still bound ('+was.length+' checked)'+(miss.length?': missing '+miss.join(' '):''))}
{const P=['v','b','e','f','u','i','p','w','o','d','a','t','g','s','z','x','k'].map(k=>edKeyFind(K(k),false).id),E_=EDT.map(t=>'tool:'+t[0]);T(same(P,E_),'each tool key picks its tool, as the tool list says')}
T(edKeyFind(K('S',{shiftKey:true}),false).id=='snap'&&edKeyFind(K('s'),false).id=='tool:start','Shift+S is snapping; S alone is still the Player start tool');
T(edKeyFind(K('z',{ctrlKey:true,shiftKey:true}),false).id=='redo'&&edKeyFind(K('}',{ctrlKey:true,shiftKey:true}),false).id=='front','Ctrl+Shift+Z redoes; Ctrl+} still sends to the front');
T(edKeyFind(K('b'),true)==null&&edKeyFind(K('s',{ctrlKey:true}),true).id=='save'&&edKeyFind(K('Escape'),true).id=='blur','while typing: only Ctrl+S and Esc do anything');
{ED.pd={pts:[[0,0]]};T(edKeyFind(K('Enter'),false).id=='pdend'&&edKeyFind(K('Backspace'),false).id=='pdback'&&edKeyFind(K('Escape'),false).id=='pdesc','while drawing a path: Enter, Backspace and Esc are the path\\'s');ED.pd=null}
// every key written in the tables does what the table says it does (the list and the matcher agree)
{const bad=[];const ev=spec=>{const T_=spec.split('+'),k=T_.pop(),M=new Set(T_);const key={Esc:'Escape',Space:' ',Arrows:'ArrowLeft',Plus:'+',Minus:'-'}[k]||(k.length==1?(M.has('Shift')?k.toUpperCase():k.toLowerCase()):k);return K(key,{ctrlKey:M.has('Ctrl'),shiftKey:M.has('Shift'),altKey:M.has('Alt')})};
 for(const b of edKeyList().concat(PSKEYS))for(const s of b.keys)if(!edKeyIs(s,ev(s),b.loose))bad.push(b.id+':'+s);T(!bad.length,'every key the tables name is matched by that very key ('+bad.join(' ')+')')}
// the mouse modifiers come from the table: change one and the editor follows it
{const r=EDMOUSE.find(b=>b.id=='ptdel'),m0=r.mod;edSelect([{t:'l',o:road}]);r.mod='shift';click(400,640,{shiftKey:true});T(road.pts.length==2,'the modifier for removing a point is read from EDMOUSE (moved to Shift here, Shift+click removed)');edUndo();r.mod=m0;edSelect([])}
// ---------- the Controls panel ----------
{const h=wkCtlHTML('ed');const miss=[];for(const b of edKeyList()){for(const s of b.keys)if(!h.includes(edEsc(edKeyTxt(s))))miss.push(s);if(!h.includes(edEsc(b.d)))miss.push(b.d)}for(const b of EDMOUSE)if(!h.includes(edEsc(b.keys))||!h.includes(edEsc(b.d)))miss.push(b.keys);
 T(!miss.length,'the Controls panel lists every key and mouse binding from the tables'+(miss.length?': missing '+miss.slice(0,4).join(' | '):''));
 T(h.includes('Shift+S')&&h.includes('Alt+click a point')&&h.includes('Double-click a line')&&h.includes('Drag a box over points')&&h.includes('Ctrl (⌘)'),'… with Shift+S and the point editing controls');
 T(/Snapping.*ON.*16 px/.test(h)&&h.includes('Things snap to 16 px; collision shapes and their points to 4 px'),'it shows snapping: on, 16 px')}
ED.snap=0;T(/OFF/.test(wkCtlHTML('ed'))&&wkCtlHTML('ed').includes('Off: things go exactly where you put them'),'… and off, when snap is off');ED.snap=1;edSnapSize(8);T(wkCtlHTML('ed').includes('value=8 selected'),'… and the snap size chosen');edSnapSize(16);
edKey(K('?',{shiftKey:true}));T(WKCTL=='ed','? opens it');edKey(K('Escape'));T(WKCTL==null&&ED.tool=='select','Esc closes it (and does nothing else)');edKey(K('F1'));T(WKCTL=='ed','F1 opens it again');edKey(K('?'));T(WKCTL==null,'? closes it');
wkCtlToggle('ed');edTeardown();T(WKCTL==null,'closing the editor closes it');
// ---------- hints ----------
edOpen(d,'saved');ED.cam={x:0,y:0,z:1};edSelect([{t:'l',o:road}]);{const h=edHintNow();T(/Path points/.test(h)&&h.includes('Alt+click: remove')&&h.includes('Delete: remove')&&h.includes('double-click a line: add')&&h.includes('arrows nudge'),'with a path selected, the line under the map says how to edit its points')}
edSelect([{t:'o',o:bench}]);ED.she=1;T(/Polygon shape points/.test(edHintNow()),'… and for a polygon shape being edited');edSetShape(ED.sel,'r');T(/Collision shape/.test(edHintNow())&&edHintNow().includes('drag inside: move it'),'… and for a box shape');
ED.snap=0;later();edDown(SX(608,312));edMove(SX(620,315));T(/Moving: \\+12, \\+3 px/.test(edHintNow()),'while dragging it shows exactly how far ('+edHintNow().slice(0,40)+')');edKey(K('Escape'));ED.snap=1;
edTeardown();
// ---------- Prop Studio ----------
await psOpen('couch');
{const P0=edClone(PST.def.foot),z=PST.z||psZoom(),at=(fx,fy)=>({clientX:(fx+PSM+PST.w/2)*z,clientY:(fy+PSM+PST.h)*z,preventDefault(){}}),f=PST.def.foot;PST.tool='foot';
 psDown(at(f.x+f.w/2,f.y+f.h/2));psMove(at(f.x+f.w/2+5,f.y+f.h/2-2));psUp();T(PST.def.foot.x==P0.x+5&&PST.def.foot.y==P0.y-2&&PST.def.foot.w==P0.w,'Prop Studio: drag inside the ground box to move it (by how far the pointer went)');
 psUndo();T(same(PST.def.foot,P0),'undo');psRedo();T(PST.def.foot.x==P0.x+5,'redo (new)');psUndo();
 const f2=PST.def.foot;psDown(at(f2.x+f2.w,f2.y+f2.h/2));psMove(at(f2.x+f2.w+7,f2.y+f2.h/2));psUp();T(PST.def.foot.w==P0.w+7&&PST.def.foot.x==P0.x,'drag its right edge to make it wider');psUndo();
 psDown(at(f2.x-30,f2.y-30));psMove(at(f2.x-20,f2.y-24));psUp();T(PST.def.foot.w==10&&PST.def.foot.h==6,'drag elsewhere: a new box (as before)');psUndo();
 psKey(KD('ArrowLeft'));T(PST.def.foot.x==P0.x-1,'arrow keys move the ground box 1 px');psKey(KD('ArrowUp',{shiftKey:true}));T(PST.def.foot.y==P0.y-PSNUDGE,'Shift+arrow: '+PSNUDGE+' px');
 psKey(KD('z',{ctrlKey:true}));psKey(KD('z',{ctrlKey:true}));T(same(PST.def.foot,P0),'Ctrl+Z undoes them');psKey(KD('Z',{ctrlKey:true,shiftKey:true}));T(PST.def.foot.x==P0.x-1,'Ctrl+Shift+Z redoes');psKey(KD('y',{ctrlKey:true}));T(PST.def.foot.y==P0.y-PSNUDGE,'Ctrl+Y redoes');
 const fx=PST.def.foot.x;psKey(KD('ArrowLeft',{target:{tagName:'INPUT'}}));T(PST.def.foot.x==fx,'arrows in a text box are the box\\'s, not the ground box\\'s')}
{PST.tool='lamp';PST.def.lights=[];psLampAdd(0,-10);T(PST.def.lights.length==1&&PST.li==0,'Prop Studio: a lamp is added');const z=PST.z||psZoom(),at=(fx,fy)=>({clientX:(fx+PSM+PST.w/2)*z,clientY:(fy+PSM+PST.h)*z,preventDefault(){}});
 psDown(at(.4,-10.3));psMove(at(3.4,-12.3));psUp();T(PST.def.lights[0].x==3&&PST.def.lights[0].y==-12,'a lamp pressed a little off its middle moves by how far the pointer went, with no jump');
 psUndo();T(PST.def.lights[0].x==0,'moving a lamp can be undone (new)');psKey(KD('ArrowRight'));T(PST.def.lights[0].x==1,'arrow keys move the lamp selected');
 psKey(KD('Delete'));T(!PST.def.lights.length,'Delete removes the lamp selected');psUndo();T(PST.def.lights.length==1,'undo brings it back');
 const n=PST.undo.length;psDown(at(1,-10));psUp();T(PST.undo.length==n,'clicking a lamp without moving it adds no undo step')}
// ---------- Prop Studio: a polygon ground box ----------
{const z=PST.z||psZoom(),at=(fx,fy,o)=>Object.assign({clientX:(fx+PSM+PST.w/2)*z,clientY:(fy+PSM+PST.h)*z,preventDefault(){}},o||{}),F=()=>PST.def.foot;
 PST.tool='foot';PST.def.foot={x:-10,y:-8,w:20,h:8};PST.def.solid=true;PST.fpi=[];const u0=PST.undo.length;
 psFootShape('poly');T(same(F().pts,[[-10,-8],[10,-8],[10,0],[-10,0]])&&F().w==20&&F().h==8,'Polygon: the ground box becomes its 4 corners');T(PST.undo.length==u0+1,'… in one undo step');
 T(psHelp().startsWith('Polygon:')&&psHelp().includes('Alt+click: remove')&&psHelp().includes('double-click an edge: add')&&(psHelp().match(/Delete/g)||[]).length==1,'the line under the picture says how to edit the points ('+psHelp().slice(0,60)+')');
 T(/Ground box shape/.test(document.getElementById('ps').innerHTML)&&/4 points/.test(document.getElementById('ps').innerHTML),'the panel shows the shape choice and the points');
 psDown(at(10,-8));T(same(psFpi(),[1]),'click a point: it is selected');psMove(at(13.4,-11.2));psUp();T(same(F().pts[1],[13,-11]),'drag it: it moves by whole pixels, no jump');T(F().w==23&&F().y==-11&&F().x==-10,'x, y, w, h follow it (the box round the points, for older games)');
 psUndo();T(same(F().pts[1],[10,-8]),'undo puts it back');psRedo();T(same(F().pts[1],[13,-11]),'redo moves it again');
 psDown(at(10,0,{shiftKey:true}));psUp();T(same(psFpi(),[1,2]),'Shift+click selects another point');
 psKey(KD('ArrowRight'));T(F().pts[1][0]==14&&F().pts[2][0]==11&&F().pts[0][0]==-10,'arrow keys move only the points selected');psKey(KD('ArrowDown',{shiftKey:true}));T(F().pts[2][1]==PSNUDGE,'Shift+arrows: '+PSNUDGE+' px');
 {const gid=document.getElementById;document.getElementById=id=>id=='psask'?null:gid(id);psKey(KD('Escape'));document.getElementById=gid}T(!psFpi().length,'Esc unselects the points');
 const A=F().pts[0],B=F().pts[1],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;psDown(at(mx,my,{detail:1}));psUp();psDown(at(mx,my,{detail:2}));psUp();
 T(F().pts.length==5&&same(psFpi(),[1])&&Math.abs(F().pts[1][0]-Math.round(mx))<=1,'double-click an edge: a point is added there, selected');
 const q1=F().pts[1].slice();psDown(at(q1[0],q1[1],{altKey:true}));psUp();T(F().pts.length==4&&!F().pts.some(q=>same(q,q1)),'Alt+click a point removes it');
 psKey(KD('a',{ctrlKey:true}));T(psFpi().length==4,'Ctrl+A selects every point');psKey(KD('Delete'));T(F().pts.length==4&&/at least 3/.test(PST.msg||''),'it keeps at least 3 points');
 psPtSel([0]);psKey(KD('Delete'));T(F().pts.length==3,'Delete removes the point selected');psPtSel([0]);psKey(KD('Backspace'));T(F().pts.length==3,'… but not below 3');
 const P1=edClone(F().pts),cx=(P1[0][0]+P1[1][0]+P1[2][0])/3,cy=(P1[0][1]+P1[1][1]+P1[2][1])/3;psPtSel([]);psDown(at(cx,cy));psMove(at(cx+3,cy+2));psUp();
 T(F().pts.every((q,i)=>q[0]==P1[i][0]+3&&q[1]==P1[i][1]+2),'drag inside: the whole shape moves');psKey(KD('ArrowLeft'));T(F().pts.every((q,i)=>q[0]==P1[i][0]+2),'arrows with no point selected move the whole shape');
 psDown(at(-60,-40));psMove(at(60,30));psUp();T(psFpi().length==3,'drag a box from outside: the points inside it are selected');
 psPtSel([0]);psPtSet('x',5);T(F().pts[0][0]==5,'the point selected can be typed in');T(/Point 1/.test(document.getElementById('ps').innerHTML),'… its X and Y are in the panel');
 const P2=edClone(F().pts);psFlip(1);T(F().pts.every((q,i)=>q[0]==-P2[i][0]&&q[1]==P2[i][1]),'FLIP mirrors the polygon too');psUndo();T(same(F().pts,P2),'… and undoes');
 const fp=edClone(F());const v=prVal(Object.assign(psDef(),{id:'u_poly_test'}),{player:true});T(v.ok&&same(v.def.foot.pts,fp.pts)&&v.def.foot.w==fp.w,'a prop saved with it keeps its points');
 F().pts=[[0,0],[5,0],[10,0]];psFootBox(F());psRender();T(/all in a line/.test(document.getElementById('ps').innerHTML),'points all in a line: a warning in the panel');
 const v2=prVal(Object.assign(psDef(),{id:'u_poly_test'}),{player:true});T(!v2.ok&&/in a line/.test(v2.errors.join()),'… and it can\\'t be saved like that');
 PST.def.foot=edClone(fp);psFootShape('box');T(!F().pts&&F().x==fp.x&&F().w==fp.w&&F().h==fp.h,'Box: the box round the polygon');psUndo();T(!!psPoly(),'undo makes it a polygon again');
 const h=wkCtlHTML('ps');T(h.includes('Ground box (polygon)')&&h.includes('Double-click an edge')&&h.includes('Alt+click a point')&&h.includes('Drag inside the shape'),'Controls list the polygon\\'s mouse bindings (from the map editor\\'s)');
 psFootShape('box');PST.tool='pen'}
// ---------- a prop's polygon ground box in the game and the map editor ----------
{const art=prArtFrom(new Uint8ClampedArray(20*16*4).fill(200),20,16),pts=[[-10,-2],[0,-12],[10,-2],[0,0]],D0={format:'zombdash-prop',version:1,id:'u_polyfoot',name:'Poly',category:'other',rev:1,art,foot:{pts},solid:true};
 const v=prVal(D0,{player:true});T(v.ok&&same(v.def.foot,{x:-10,y:-12,w:20,h:12,pts}),'a prop file: foot.pts, with x, y, w, h worked out from them');
 const bad=n=>!prVal(Object.assign({},D0,{foot:{pts:Array.from({length:n},(_,i)=>[Math.round(9*Math.cos(i)),Math.round(9*Math.sin(i))])}}),{player:true}).ok;
 T(bad(2)&&!bad(3)&&!bad(CMPOLYMAX)&&bad(CMPOLYMAX+1),'3 to '+CMPOLYMAX+' points');T(!prVal(Object.assign({},D0,{foot:{pts:[[0,0],['x',1],[3,3]]}}),{player:true}).ok,'points must be numbers');
 const vb=prVal(Object.assign({},D0,{foot:{x:-8,y:-6,w:16,h:6}}),{player:true});T(vb.ok&&same(vb.def.foot,{x:-8,y:-6,w:16,h:6}),'a box ground box is read as before');
 const r=prReg(D0,'mine');T(r.ok&&OB.u_polyfoot.sh&&OB.u_polyfoot.sh.t=='p'&&same(OB.u_polyfoot.c,[20,12]),'registered: a polygon shape (and its size as before)');
 const bb=L=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const b of L){x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[0]+b[2]);y1=Math.max(y1,b[1]+b[3])}return[x0,y0,x1,y1]};
 const B0=cmObjBoxes({k:'u_polyfoot',x:100,y:200}),b0=bb(B0);T(B0.length>=3&&Math.abs(b0[0]-90)<1.5&&Math.abs(b0[2]-110)<1.5&&Math.abs(b0[1]-188)<1.5&&b0[3]<=200.01,'its collision follows the polygon on the map ('+b0.map(Math.round)+')');
 T(B0.every(b=>b[2]<20.01),'… as a stack of rows narrower than its box');const B9=bb(cmObjBoxes({k:'u_polyfoot',x:100,y:200,r:90}));T(B9[0]>=99.9&&B9[2]<=112.1&&B9[1]>=189.9&&B9[3]<=210.1&&B9[3]-B9[1]>B9[2]-B9[0],'and turns with the prop (a quarter turn: tall, not wide: '+B9.map(Math.round)+')');
 const sh=edShapeInit({k:'u_polyfoot',x:100,y:200,r:0},'p');T(sh.t=='p'&&same(sh.pts,pts),'the map editor\\'s Polygon shape for it starts from the prop\\'s own');
 const ad=prAsDef('u_polyfoot');T(same(ad.foot.pts,pts),'a copy of it keeps the points');prUnreg('u_polyfoot');T(!OB.u_polyfoot,'(test prop removed)')}
{const h=wkCtlHTML('ps'),miss=[];for(const b of PSKEYS){for(const s of b.keys)if(!h.includes(edEsc(edKeyTxt(s))))miss.push(s);if(!h.includes(edEsc(b.d)))miss.push(b.d)}for(const [k,nm] of PST1.concat(PST2))if(!h.includes(edEsc(nm))||!h.includes(edEsc(PSTHELP[k])))miss.push(nm);
 T(!miss.length,'Prop Studio\\'s Controls list every key and every tool'+(miss.length?': missing '+miss.join(' | '):''));T(h.includes('Whole pixels'),'… and say how its snapping works')}
psKey(KD('?',{shiftKey:true}));T(WKCTL=='ps','? opens Prop Studio\\'s Controls');{const gid=document.getElementById;document.getElementById=id=>id=='psask'?null:gid(id);psKey(KD('Escape'));document.getElementById=gid}T(WKCTL==null,'Esc closes them');psKey(KD('F1'));psClose();T(WKCTL==null,'closing Prop Studio closes them');
T(!ERRS.length,'no game errors: '+ERRS.join(' | '));
})();
`, { quiet: false });
  await global.__zdW;
} catch (e) { ok(false, 'the suite ran to the end: ' + (e && e.stack || e)) }
console.log('TOTAL fails ' + fails.length + ' of ' + n); process.exit(0);
})();
