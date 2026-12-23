//# world/s5-port.js — Port Mortem (map 21) in the 2.5D view, first part: the ground of a port (cast slabs, asphalt, setts, painted lines, container slots, crane rails), the water that lies lower than it (the harbour and the small bay), the quay walls and rocks down to it, the ship's hull and her deck, the gangways, docks and the barge (Dec 23, 2026)
//# Its functions and constants start with prt / PRT (one global scope: two modules with the same name, and the later one silently wins). The cranes, containers, machines and the ship's gear:
//# world/s5-port-2.js; the boats, the docks' things, the buildings: world/s5-port-3.js. The map itself: tools/gen/section5-port.js.
const PRTID='builtin-port',prtOn=d=>{d=d||(typeof PVMD!='undefined'?PVMD:null);return !!(d&&d.id===PRTID)},prtIs=()=>typeof HS!='undefined'&&!!HS&&HS.CM===PRTID&&!!HS.PV;
const prtErr=[];   // what went wrong while building or drawing (the suite wants none)
const prtSay=(w,e)=>{if(prtErr.length<20)prtErr.push(w+': '+(e&&e.message||e))};
const prtTx=(key,w,h,fn)=>whTx('prt|'+key,Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),fn),prtR=(a,b=0,k=0)=>cmH(a*.731+b*1.37,a*.219+b*.61,5101+k);
// a number from 0 to 1 that goes by the spot a thing stands on, and a prop's own var
const prtH=(v,k)=>pvHash(Math.round(v.x),Math.round(v.y),k+5101),prtV=v=>v.o&&v.o.vr!=null?+v.o.vr:prtH(v,1),prtT=()=>(typeof performance!='undefined'&&performance.now?performance.now():0)/1000;

// ================= the ground =================
// a floor of cast slabs nx × ny tiles big (T: its colours, light to dark; o.c how big its clouds are, o.off: every other row moved so many tiles, o.sp: grit)
const prtSlabs=(T,nx,ny,sd,o={})=>(g,x,y,tx,ty)=>{const sy=Math.floor(ty/ny),of=o.off?((sy%2+2)%2)*o.off:0,sx=Math.floor((tx+of)/nx),k=cmH(sx,sy,sd)-.5;dsrCells(g,x,y,T,o.c||230,sd+1);
 g.fillStyle=k>0?'rgba(255,248,230,'+(k*.2).toFixed(3)+')':'rgba(24,26,34,'+(-k*.24).toFixed(3)+')';g.fillRect(x,y,32,32);
 for(let i=0;i<(o.sp||5);i++){const u=x+Math.floor(cmH(tx*3+i,ty,sd+5)*30),v=y+Math.floor(cmH(tx,ty*3+i,sd+6)*30),q=cmH(tx+i,ty+i,sd+7);g.fillStyle=q<.5?'rgba(30,28,34,.17)':'rgba(255,250,236,.15)';g.fillRect(u,v,q>.75?3:2,q>.4&&q<.6?2:1)}
 const jx=((tx+of)%nx+nx)%nx==0,jy=(ty%ny+ny)%ny==0,D='rgba(30,28,32,.5)',L_='rgba(255,250,236,.16)';if(jx){g.fillStyle=D;g.fillRect(x,y,2,32);g.fillStyle=L_;g.fillRect(x+2,y,1,32)}if(jy){g.fillStyle=D;g.fillRect(x,y,32,2);g.fillStyle=L_;g.fillRect(x,y+2,32,1)}
 // a joint that crumbled, a crack across a slab
 if((jx||jy)&&cmH(tx,ty,sd+9)<.13){const u=x+cmH(tx,ty,sd+10)*20,v=y+cmH(tx,ty,sd+11)*20;g.fillStyle='rgba(36,33,36,.34)';jx?g.fillRect(x,v,5,7):g.fillRect(u,y,8,5);g.fillStyle='rgba(96,104,70,.5)';jx?g.fillRect(x+1,v+2,2,3):g.fillRect(u+2,y+1,3,2)}
 if(cmH(tx,ty,sd+12)<.05){let u=x+4+cmH(tx,ty,sd+13)*20,v=y;g.fillStyle='rgba(30,28,34,.36)';for(let i=0;i<8;i++){g.fillRect(Math.round(u),v+i*4,1,4);u+=(cmH(tx+i,ty,sd+14)-.5)*7}}};
// asphalt (T its colours): grit, now and then a crack or a sealed one
const prtAsph=(T,sd)=>(g,x,y,tx,ty)=>{dsrCells(g,x,y,T,190,sd);for(let i=0;i<11;i++){const u=x+Math.floor(cmH(tx*3+i,ty,sd+5)*31),v=y+Math.floor(cmH(tx,ty*3+i,sd+6)*31),q=cmH(tx+i,ty+i,sd+7);g.fillStyle=q<.45?'rgba(16,16,22,.24)':q<.8?'rgba(214,214,220,.10)':'rgba(236,232,222,.2)';g.fillRect(u,v,q>.9?2:1.6,q>.6?1:2)}
 const c=cmH(tx,ty,sd+8);if(c<.045){let u=x,v=y+6+cmH(tx,ty,sd+9)*20;g.fillStyle=c<.02?'rgba(18,17,22,.55)':'rgba(20,20,26,.36)';for(let i=0;i<8;i++){g.fillRect(x+i*4,Math.round(v),4,c<.02?3:1);v+=(cmH(tx+i,ty,sd+11)-.5)*6}void u}};
// block pavers, 16 × 8, calm: only here and there one darker or lighter than the rest
const prtPave=(T,sd)=>(g,x,y,tx,ty)=>{dsrCells(g,x,y,T,170,sd);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const u=x+i*16+(j%2?8:0),v=y+j*8,k=cmH(tx*2+i,ty*4+j,sd+4);if(k<.14||k>.88){g.fillStyle=k<.14?'rgba(20,20,26,.13)':'rgba(255,248,232,.1)';g.fillRect(u,v,Math.min(16,x+32-u),8)}g.fillStyle='rgba(22,20,24,.2)';g.fillRect(u,v,1,8)}g.fillStyle='rgba(22,20,24,.17)';for(let j=0;j<4;j++)g.fillRect(x,y+j*8,32,1)};
// granite setts of the old harbour
const prtSetts=(T,sd)=>(g,x,y,tx,ty)=>{g.fillStyle='#45433f';g.fillRect(x,y,32,32);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const o=(j+ty*4)%2?4:0,u=x+i*8+o,v=y+j*8,k=cmH(tx*4+i,ty*4+j,sd),n=dsrN(u,v,90,sd+1);g.fillStyle=T[Math.max(0,Math.min(T.length-1,Math.floor((n*.7+k*.5-.1)*T.length)))];const w=Math.min(7,x+32-u);g.fillRect(u,v,w,7);if(o&&i==3){g.fillRect(x,v,3,7)}g.fillStyle='rgba(255,250,236,.12)';g.fillRect(u,v,w,1);if(k<.07){g.fillStyle='rgba(98,112,66,.6)';g.fillRect(u,v+6,w,2)}}};
// a ship's deck: welded plates in oxide red, scuffed to the primer and the steel where people walk
const prtDeckP=(T,nx,ny,sd,o={})=>(g,x,y,tx,ty)=>{const sx=Math.floor(tx/nx),sy=Math.floor(ty/ny),k=cmH(sx,sy,sd)-.5;dsrCells(g,x,y,T,120,sd+1);g.fillStyle=k>0?'rgba(255,226,200,'+(k*.14).toFixed(3)+')':'rgba(20,14,20,'+(-k*.2).toFixed(3)+')';g.fillRect(x,y,32,32);
 for(let i=0;i<5;i++){const u=x+Math.floor(cmH(tx*3+i,ty,sd+5)*28),v=y+Math.floor(cmH(tx,ty*3+i,sd+6)*30),q=cmH(tx+i,ty+i,sd+7);g.fillStyle=q<.3?'rgba(150,84,44,.34)':q<.6?'rgba(30,18,22,.22)':q<.86?'rgba(214,170,140,.16)':'rgba(170,176,184,.3)';g.fillRect(u,v,2+q*5,q>.5?1:2)}
 if((tx%nx+nx)%nx==0){g.fillStyle='rgba(24,14,18,.42)';g.fillRect(x,y,1.6,32);g.fillStyle='rgba(255,214,186,.17)';g.fillRect(x+1.6,y,1,32)}if((ty%ny+ny)%ny==0){g.fillStyle='rgba(24,14,18,.42)';g.fillRect(x,y,32,1.6);g.fillStyle='rgba(255,214,186,.17)';g.fillRect(x,y+1.6,32,1)}
 // tread bumps where the plates are not smooth
 if(o.tr){g.fillStyle='rgba(255,226,200,.12)';for(let j=4;j<32;j+=8)for(let i=4;i<32;i+=8)g.fillRect(x+i+((j>>3)%2?0:4)-1,y+j,3,1.4)}};
const PRTG={
 quay:prtSlabs(['#8b867b','#949083','#9c988b','#a49f92'],4,3,5201,{off:2}),
 slab:prtSlabs(['#787a7a','#808281','#888a88','#90918e'],3,3,5221),
 dark:prtAsph(['#45474c','#4a4c51','#505257','#56585c'],5241),
 lane:prtAsph(['#5a5b5d','#616263','#68696a','#706f6e'],5261),
 pave:prtPave(['#73706a','#7a776f','#817d75','#888479'],5281),
 runway:prtSlabs(['#84837c','#8c8b83','#94928a','#9b9990'],2,20,5301,{sp:7}),
 setts:prtSetts(['#6f6b64','#7a766d','#858076','#908b80','#78736c'],5321),
 deck:prtDeckP(['#6a3f38','#73463d','#7b4d42','#845547'],3,2,5341),
 hatch:prtDeckP(['#54665f','#5b6e66','#62766d','#697e75'],6,7,5361,{tr:1}),
 // dry seaside grass: soft clouds of three greens, tufts leaning with the wind, a flower now and then; dune sand, drifted; clean crushed stone
 grass(g,x,y,tx,ty){dsrCells(g,x,y,['#454c33','#4d5438','#555c3e','#5f6545'],150,5401);for(let i=0;i<9;i++){const u=x+Math.floor(cmH(tx*3+i,ty,5405)*30),v=y+4+Math.floor(cmH(tx,ty*3+i,5406)*27),q=cmH(tx+i,ty+i,5407);g.fillStyle=q<.4?'#39402b':q<.8?'#6d7350':'#8a8a5c';g.fillRect(u,v-3,1,4);if(q>.3)g.fillRect(u+2,v-2,1,3)}if(cmH(tx,ty,5408)<.05){g.fillStyle='#d8d2b8';g.fillRect(x+6+cmH(tx,ty,5409)*20,y+6+cmH(ty,tx,5409)*20,2,2)}},
 sand(g,x,y,tx,ty){dsrCells(g,x,y,['#927f5c','#9b8864','#a4916c','#ad9a75'],170,5411);for(let i=0;i<7;i++){const u=x+Math.floor(cmH(tx*3+i,ty,5415)*28),v=y+Math.floor(cmH(tx,ty*3+i,5416)*30),q=cmH(tx+i,ty+i,5417);g.fillStyle=q<.5?'rgba(70,54,34,.22)':'rgba(255,240,206,.2)';g.fillRect(u,v,3+q*5,1)}if(cmH(tx,ty,5418)<.05){g.fillStyle='#ded2b4';g.fillRect(x+4+cmH(tx,ty,5419)*22,y+4+cmH(ty,tx,5419)*22,3,2)}},
 stone(g,x,y,tx,ty){dsrCells(g,x,y,['#4f4f4e','#575755','#5f5e5b','#676662'],160,5431);for(let i=0;i<15;i++){const u=x+Math.floor(cmH(tx*3+i,ty,5435)*30),v=y+Math.floor(cmH(tx,ty*3+i,5436)*30),k=cmH(tx+i,ty+i,5437);g.fillStyle=k<.36?'#414143':k<.76?'#74726c':'#88857d';g.fillRect(u,v,k>.8?3:2,k>.55?2:1)}},
 dirt:(g,x,y,tx,ty)=>JNCG.dirt(g,x,y,tx,ty),gravel:(g,x,y,tx,ty)=>JNCG.gravel(g,x,y,tx,ty),cinder:(g,x,y,tx,ty)=>JNCG.cinder(g,x,y,tx,ty)};
const PRTGK=[['quay','Quay slabs (light concrete)'],['slab','Concrete slabs (grey)'],['dark','Asphalt (dark, a container yard)'],['lane','Asphalt (light, worn)'],['pave','Block pavers'],['runway','Crane runway (concrete strips)'],['setts','Granite setts'],['deck','Ship’s deck (red plates)'],['hatch','Hatch cover (green-grey plates)'],['dirt','Trodden earth'],['gravel','Gravel'],['cinder','Cinders'],['stone','Crushed stone (grey)'],['grass','Seaside grass'],['sand','Dune sand']];
const prtGr=k=>PRTG[k]||(CMTI[k]&&CMTI[k].f)||PRTG.slab;
// A piece of ground: straight edges where people poured it (e: 0), ragged where nobody did. b: what its edge is (none, a kerb, a drain channel, a seam of tar)
function prtGround(g,P,o){if(P.length<3)return;const B=P[0][0]===P[P.length-1][0]&&P[0][1]===P[P.length-1][1]?P:P.concat([P[0]]),amp=+po(o,'e',0),s=po(o,'s','slab'),f=prtGr(s),k=5400+Math.round(cmR(o,1,1)*20);if(!hwCan()){cmFillPoly(g,P,'#7c7c7a');return}
 jncCells(g,cmPolyBB(P),f,amp?(x,y,e)=>e?cmPolyIn(P,x+jncWob(x,y,k)*amp,y+jncWob(x+900,y+300,k)*amp):cmPolyIn(P,x,y):(x,y)=>cmPolyIn(P,x,y),(x,y)=>cmPolyDist(B,x,y),amp*1.7);
 const b=po(o,'b','none');if(b=='none')return;const ln=(w,c)=>cmLine(g,B,w,c,'butt');
 if(b=='kerb'){ln(9,'rgba(24,22,28,.34)');ln(6.4,'#a39f94');ln(1.6,'rgba(255,252,240,.4)');prtJoints(g,B,30,6.4,'rgba(30,28,34,.5)')}
 else if(b=='drain'){ln(13,'#8d8a80');ln(8,'#2a2a2e');cmDash(g,B,7,'#5f6266',2.4,2.6);ln(1,'rgba(0,0,0,.4)')}
 else if(b=='seam'){ln(5,'rgba(26,24,28,.4)');ln(2,'rgba(22,20,24,.6)')}}
const prtJoints=(g,P,st,w,c)=>cmAlong(P,st,(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.fillRect(-.7,-w/2,1.4,w);g.restore()});
cmAddPath({id:'prtground',n:'Port ground (slabs, asphalt, pavers, setts, deck)',cat:'shape',closed:1,sharp:1,pri:-118,def:{o:{s:'slab',e:0,b:'none'}},opts:[['s','Ground',PRTGK],['e','Raggedness of its edge',[0,40]],['b','Its edge',[['none','Nothing'],['kerb','Kerb'],['drain','Drain channel'],['seam','Tar seam']]]],f:prtGround});
// ---------- paint: lines that tyres have worn ----------
// d: solid, dash (26 on, 22 off), haz (yellow and black, slanted), dots; k: how worn (0..1)
function prtMark(g,P,o){const w=o.w||6,c=cmCol(o.c,'#e6c23a'),d=po(o,'d','solid'),wr=+po(o,'k',.35),st=4,sd=Math.round(cmR(o,2,3)*90);let run=0;if(!hwCan()){cmLine(g,P,w,c,'butt');return}
 g.save();cmAlong(P,st,(x,y,a,s)=>{run=s;if(d=='dash'&&s%48>26||d=='dots'&&s%20>7)return;const n=Math.max(1,Math.round(w/5)),cw=w/n;g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<n;i++){const v=-w/2+(i+.5)*cw,q=cmH(Math.floor(s/st)+i*17,sd,5421)*.55+dsrN(x+i*9,y,46,5423)*.62;if(q<wr*.72)continue;let col=c,al=q<wr*1.02?.45:.86;if(d=='haz'){const z=((s+v)%28+28)%28;col=z<14?c:'#26242a';al=z<14?al:.8}g.globalAlpha=al;g.fillStyle=col;g.fillRect(-st/2-.2,v-cw/2,st+.4,cw)}g.restore()});g.restore();void run}
cmAddPath({id:'prtmark',n:'Painted line on a port’s ground (worn; plain, dashed, hazard)',cat:'line',w:6,wr:[2,40],sharp:1,pri:-60,def:{c:'#e6c23a',o:{d:'solid',k:.35}},opts:[['d','Pattern',[['solid','Solid'],['dash','Dashed'],['haz','Hazard stripes'],['dots','Dots']]],['k','Wear',[0,1]]],f:prtMark});
// ---------- container slots: painted corners, a number in each (nx along, ny across; v 1: they stand upright on the map) ----------
function prtSlots(g,o){const O=k=>+ao(o,k,1)||1,up=+ao(o,'v',0),L=up?54:194,D=up?194:54,nx=O('nx'),ny=O('ny'),c=cmCol(o.c,'#e2ded0'),t=cmTxt(ao(o,'t','A'),3);if(!hwCan())return;const bit=(x,y,w,h,i)=>{const k=cmH(x*.31,y*.17+i,5441);if(k<.16)return;g.globalAlpha=k<.4?.34:.62;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};g.save();
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=o.x+i*L,y=o.y+j*D;for(const[a,b,sx,sy]of[[x+3,y+3,1,1],[x+L-3,y+3,-1,1],[x+3,y+D-3,1,-1],[x+L-3,y+D-3,-1,-1]]){bit(sx>0?a:a-14,sy>0?b:b-3,14,3,1);bit(sx>0?a:a-3,sy>0?b:b-12,3,12,2)}
  g.globalAlpha=.5;spPix(g,t+(j+1)+String(i+1).padStart(2,'0'),up?x+L/2:x+L/2,y+D/2-5,c,2,'c')}g.restore()}
cmAddArea({id:'prtslots',n:'Container slots (painted corners and numbers)',cat:'ground',fl:null,def:{w:388,h:216,c:'#e2ded0',o:{nx:2,ny:4,v:0,t:'A'}},opts:[['nx','Side by side',[1,12]],['ny','In rows',[1,12]],['v','Upright',[[0,'No'],[1,'Yes']]],['t','Letters',null]],min:[54,54],pri:-58,f:prtSlots});
// ---------- a crane's rail: one rail in a steel channel along a concrete beam, hazard lines beside it ----------
function prtCrail(g,P,o){if(!hwCan()){cmLine(g,P,8,'#4a4c52','butt');return}cmLine(g,P,40,'#86837a','butt');for(const s of[-20,20])cmLine(g,cmOffset(P,s),2,'rgba(28,26,30,.5)','butt');cmAlong(P,9,(x,y,a,s)=>{const k=cmH(Math.round(s),1,5451);g.save();g.translate(x,y);g.rotate(a);g.fillStyle=k<.4?'rgba(24,22,28,.10)':'rgba(255,250,236,.08)';g.fillRect(-4,-19+k*30,8+k*8,3);if(s%96<9){g.fillStyle='rgba(28,26,30,.42)';g.fillRect(-1,-20,1.6,40)}g.restore()});
 cmLine(g,P,15,'rgba(20,18,22,.55)','butt');cmLine(g,P,12,'#2b2a2f','butt');cmLine(g,cmOffset(P,1.6),7,'rgba(8,8,12,.6)','butt');cmLine(g,P,5.4,'#7d8087','butt');cmLine(g,cmOffset(P,-.8),2,'rgba(240,244,250,.75)','butt');for(const s of[-7.6,7.6])cmLine(g,cmOffset(P,s),1.4,'#6b655c','butt');
 cmAlong(P,64,(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#55524d';g.fillRect(-4,-11,8,3.4);g.fillRect(-4,7.6,8,3.4);g.fillStyle='rgba(180,120,80,.5)';g.fillRect(-2,-10.4,3,1.4);g.restore()});void o}
cmAddPath({id:'prtcrail',n:'Crane rail in the quay (steel in a channel)',cat:'path',w:40,pri:-104,sharp:1,def:{o:{}},opts:[],f:prtCrail});

// ================= the water =================
// A basin is a closed path (kind prtsea); its water lies d lower than the ground. A ship in it is a slit in its outline and a path of her own (kind prthull): her deck is ground, level with the
// quay. All of it is drawn every frame under the people, for it shifts against its rim as the camera moves: the water, the walls and rocks down to it, the hull; the gangways and docks lie over it.
const PRTW={deep:[[30,58,70],[24,48,62]],mid:[44,80,90],lit:[72,112,116],wall:[34,48,48]};
const prtSeas=()=>{const V=prtIs()?HS.PV:null;return V&&V.PRT||null};
function prtSeaMake(o,d){const P=cmPathSm(o).slice();if(P.length>1&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<1)P.pop();const hw=-(+po(o,'d',60)),B=cmPolyBB(P),S={o,P,hw,s:1/(1-hw/PVZ),bb:[Math.max(-40,B.x0),Math.max(-40,B.y0),Math.min(WW+40,B.x1),Math.min(WH+40,B.y1)],E:[],R:[],H:[],D:[]};
 const hulls=(d.paths||[]).filter(p=>p.p=='prthull').map(p=>({o:p,P:prtRing(cmPathSm(p))})),rocks=(d.paths||[]).filter(p=>p.p=='prtrocks').map(p=>({o:p,P:cmPathSm(p)})),on=(H_,p)=>H_.P.some(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])<1.6);
 S.H=hulls.filter(H_=>P.some(p=>on(H_,p))).map(H_=>prtHullMake(H_,S));
 // its walls: every edge that is land's, not a hull's, not the slit, not at the map's border; n points out over the water
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2)continue;if(hulls.some(H_=>on(H_,a)||on(H_,b))||P.some((q,j)=>q[0]==b[0]&&q[1]==b[1]&&P[(j+1)%P.length][0]==a[0]&&P[(j+1)%P.length][1]==a[1]))continue;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(m[0]<2||m[1]<2||m[0]>WW-2||m[1]>WH-2)continue;let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(!cmPolyIn(P,m[0]+n[0]*3,m[1]+n[1]*3))n=[-n[0],-n[1]];
  const rk=rocks.find(r=>cmPolyDist(r.P,m[0],m[1])<30);S.E.push({a,b,l,n,rk:!!rk})}
 S.R=prtBanks(S);S.D=(d.areas||[]).filter(a=>PRTDK[a.a]&&prtTouch(P,a)).map(a=>prtDeckMake(a,S,d));
 return S}
const prtRing=P=>{const Q=P.slice();if(Q.length>1&&Math.hypot(Q[0][0]-Q[Q.length-1][0],Q[0][1]-Q[Q.length-1][1])<1)Q.pop();return Q};
const prtTouch=(P,a)=>{for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(cmPolyIn(P,a.x+a.w*i/4,a.y+a.h*j/4))return true;return false};
// ---- its colours: one picture of the whole basin at half size: darker and greener by the walls, the evening's sky lying on it in long soft bands ----
function prtSeaPic(S){if(S.pic)return S.pic;const[x0_,y0_,x1_,y1]=S.bb,x0=x0_<0?x0_-170:x0_,x1=x1_>WW?x1_+170:x1_,y0=y0_<0?y0_-130:y0_,Q=4,w=Math.ceil((x1-x0)/Q),h=Math.ceil((y1-y0)/Q),G=16,gw=Math.ceil((x1-x0)/G)+1,gh=Math.ceil((y1-y0)/G)+1;let F=new Float32Array(gw*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=x0+i*G,y=y0+j*G;F[j*gw+i]=x<4||y<4||x>WW-4||y>WH-4||cmPolyIn(S.P,x,y)?1:0}
 for(let r=0;r<3;r++){const T=new Float32Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){let s=0,n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const u=Math.max(0,Math.min(gw-1,i+a)),v=Math.max(0,Math.min(gh-1,j+b));s+=F[v*gw+u];n++}T[j*gw+i]=s/n}F=T}
 const at=(x,y)=>{const u=Math.max(0,Math.min(gw-1.001,(x-x0)/G)),v=Math.max(0,Math.min(gh-1.001,(y-y0)/G)),i=u|0,j=v|0,a=u-i,b=v-j;return(F[j*gw+i]*(1-a)+F[j*gw+i+1]*a)*(1-b)+(F[(j+1)*gw+i]*(1-a)+F[(j+1)*gw+i+1]*a)*b};
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),I=g.createImageData(w,h),D=I.data,mix=(a,b,t)=>a+(b-a)*t,sky=S.sky||PRTSKY;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*Q,y=y0+j*Q,k=Math.max(0,Math.min(1,(at(x,y)-.45)*1.9)),n=dsrN(x*.6,y*1.7,230,5501)*.62+dsrN(x,y*2.2,74,5502)*.38,t=k*k*(3-2*k),A=PRTW.deep[0],B=PRTW.deep[1];let c=[0,1,2].map(q=>mix(PRTW.wall[q],mix(A[q],B[q],n),t));
   const e=Math.max(0,Math.min(1,(n-.42)*3))*t*.62;c=[0,1,2].map(q=>mix(c[q],PRTW.mid[q],e));
   const v=dsrN(x*.3,y*3.4,190,5503)*.5+dsrN(x*.45+40,y*6,70,5504)*.32+dsrN(x*.7,y*9,34,5506)*.18,z=Math.max(0,Math.min(1,(v-.47)*4.2))*t*sky[3];c=[0,1,2].map(q=>mix(c[q],sky[q],z));const dz=(pvHash(i,j,5505)-.5)*5,o=(j*w+i)*4;for(let q=0;q<3;q++)D[o+q]=Math.max(0,Math.min(255,c[q]+dz));D[o+3]=255}
 g.putImageData(I,0,0);return S.pic={cv,Q,x0,y0}}
const PRTSKY=[132,158,170,.36];   // the sky as the water gives it back, and how much
// ---- ripples: a tile of a few frames that run into each other, in three strengths ----
let PRTRIP=null;const PRTRN=192,PRTRF=12;
function prtRipples(){if(PRTRIP)return PRTRIP;const N=PRTRN,F=PRTRF,T=6.28319,WV=[[2,11,1,1],[-3,14,1,.9],[4,19,-1,.8],[-5,9,1,.66],[1,24,2,.7],[7,21,-1,.5],[-1,6,1,.8],[3,31,2,.45]],mk=()=>{const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),I=g.createImageData(N,N);return{cv,g,I,U:new Uint32Array(I.data.buffer)}},C=(r,g,b,a)=>(a<<24|b<<16|g<<8|r)>>>0;PRTRIP=[[],[],[]];
 for(let f=0;f<F;f++){const L=[mk(),mk(),mk()];for(let y=0;y<N;y++)for(let x=0;x<N;x+=2){let v=0;for(const[a,b,c,k]of WV)v+=Math.sin((x*a+y*b)/N*T+f*c/F*T+a*b)*k;v/=2.9;for(let j=0;j<3;j++){const e=[.30,.12,-.04][j];let c=0;if(v>1.02+e)c=C(226,232,226,112);else if(v>.78+e)c=C(150,186,188,58);else if(v<-1.16-e)c=C(6,16,24,84);else if(v<-.86-e)c=C(10,24,32,44);if(c)L[j].U[y*N+x]=L[j].U[y*N+x+1]=c}}L.forEach((q,j)=>{q.g.putImageData(q.I,0,0);PRTRIP[j].push(q.cv)})}return PRTRIP}
// ---- a frame of it ----
const prtOnS=(p,m)=>p[0]>cam.x-m&&p[0]<cam.x+W+m&&p[1]>cam.y-m&&p[1]<cam.y+H+m;
function prtSeaDraw(S,t){const c=pkmEye(),pr=c.pr,g=X,hw=S.hw,s=S.s,x0=cam.x-2,y0=cam.y-2,x1=x0+W+4,y1=y0+H+4,sm=g.imageSmoothingEnabled;
 g.save();try{g.beginPath();pkmTrace(g,S.P);g.clip('evenodd');
  // the colours, on their own plane
  const T=prtSeaPic(S),X_=x=>c.x+(x-c.x)*s,Y_=y=>c.y+(y-c.y)*s,k=T.Q*s;let sx=Math.max(0,Math.floor((x0-X_(T.x0))/k)-1),sy=Math.max(0,Math.floor((y0-Y_(T.y0))/k)-1),ex=Math.min(T.cv.width,Math.ceil((x1-X_(T.x0))/k)+1),ey=Math.min(T.cv.height,Math.ceil((y1-Y_(T.y0))/k)+1);if(ex>sx&&ey>sy){g.imageSmoothingEnabled=true;g.drawImage(T.cv,sx,sy,ex-sx,ey-sy,X_(T.x0)+sx*k,Y_(T.y0)+sy*k,(ex-sx)*k,(ey-sy)*k);g.imageSmoothingEnabled=sm}
  const N=PRTRN,Rp=prtRipples(),fr=Math.floor(t*6),ox=c.x*(1-s)+t*5,oy=c.y*(1-s)+t*2.2,bx=S.bb[0]-40,ex_=S.bb[2]+40,by=S.bb[1]-90,ey_=S.bb[3]+40;for(let j=Math.floor((Math.max(y0,by)-oy)/N);oy+j*N<Math.min(y1,ey_);j++)for(let i=Math.floor((Math.max(x0,bx)-ox)/N);ox+i*N<Math.min(x1,ex_);i++){const q=pvHash(i>>1,j,5511)*.5+pvHash(i,j>>1,5512)*.5;g.drawImage(Rp[q<.42?0:q<.66?1:2][((fr+i*3+j*5)%PRTRF+PRTRF)%PRTRF],Math.round(ox+i*N),Math.round(oy+j*N))}
  // shade: under the hull's lee, the docks, along the foot of the walls
  for(const H_ of S.H)prtHullShade(g,H_,S,pr);for(const q of S.D)prtDeckShade(g,q,S,pr);if(PRTSEAB)PRTSEAB(S,g,c,t);
  // what lies in the water: banks of rock, walls, the hull
  prtBankDraw(S,g,c,t);prtWallDraw(S,g,c,t);for(const H_ of S.H)prtHullDraw(H_,S,g,c,t);
 }finally{g.restore();g.imageSmoothingEnabled=sm}
 for(const f of PRTSEAF)f(S,g,c,t);
 // the docks and gangways over it: their sides, then their planks
 const D=S.D.filter(q=>q.x1>x0-60&&q.x0<x1+60&&q.y1>y0-70&&q.y0<y1+70);for(const q of D)prtDeckSides(g,c,q,S,S.D);for(const q of D)g.drawImage(q.tx,q.x0,q.y0)}
let PRTSEAB=null;   // the boats' shade on it (s5-port-3.js)
const PRTSEAF=[];   // more to draw on a basin once its walls are there: f(S, g, eye, t)
{const l0=lowDraw;lowDraw=function(){l0();const V=prtIs()?HS.PV:null;if(!V||!V.PRT||!X||!X.drawImage||!hwCan()||!pkmReal())return;const t=prtT();for(const S of V.PRT)if(S.bb[0]<cam.x+W+60&&S.bb[2]>cam.x-60&&S.bb[1]<cam.y+H+90&&S.bb[3]>cam.y-60)try{prtSeaDraw(S,t)}catch(e){prtSay('water',e)}}}
// (the picture of the ground has the water too, flat: the menus' view and the map's little picture)
function prtSea(g,P,o){cmFillPoly(g,P,'#294c58');if(!hwCan()||!g.clip)return;g.save();g.beginPath();pkmTrace(g,P);g.clip('evenodd');const B=cmPolyBB(P);for(let y=Math.max(0,B.y0);y<Math.min(WH,B.y1);y+=9)for(let x=Math.max(0,B.x0)+cmH(y,3,5521)*60;x<Math.min(WW,B.x1);x+=54+cmH(x,y,5522)*90){const k=cmH(x,y,5523);g.fillStyle=k<.4?'rgba(12,28,36,.4)':k<.86?'rgba(120,160,164,.22)':'rgba(226,226,214,.3)';g.fillRect(Math.round(x),Math.round(y+k*6),8+k*26,k<.4?2:1.4)}g.restore();void o}
cmAddPath({id:'prtsea',n:'Harbour basin (its water lies lower than the quay; blocks walking)',cat:'shape',closed:1,sharp:1,fl:2,pri:-122,def:{o:{d:60}},opts:[['d','How far down its water lies',[10,120]]],f:prtSea,coll(P,o,out){cmPolyBoxes(P,14,2,out)}});
// ---------- the walls down to the water ----------
// A wall that faces south is a plane at one y: its picture is laid down in strips, each exactly as big as it looks at its depth. (tx: as wide as the wall in map px, from x = tx0; its rows go from
// height h1 down to h0)
function prtStrip(g,c,tx,tx0,x0,x1,y,h1,h0,n){n=n||Math.max(1,Math.round((h1-h0)/4));const th=tx.height/n;for(let i=0;i<n;i++){const ha=h1-(h1-h0)*i/n,hb=h1-(h1-h0)*(i+1)/n,sa=1/(1-ha/PVZ),sb=1/(1-hb/PVZ),m=(sa+sb)/2,ya=c.y+(y-c.y)*sa,yb=c.y+(y-c.y)*sb,l=Math.max(x0,c.x+(cam.x-6-c.x)/m),r=Math.min(x1,c.x+(cam.x+W+6-c.x)/m);if(r-l<.5||yb-ya<.05)continue;g.drawImage(tx,l-tx0,i*th,r-l,th,c.x+(l-c.x)*m,ya-.15,(r-l)*m,yb-ya+.4)}}
// a quay wall seen from the water: cast concrete, weed and wet below, a fender of old tyres every so often, a ladder
const prtQuayTx=(x0,w,h)=>prtTx('qw|'+[Math.round(x0),Math.round(w),h].join(),w,h*2,(q,W_,H_)=>{for(let x=0;x<W_;x+=24){const k=prtR(x,x0,1);spR(q,['#77746b','#7f7c72','#878377'][Math.floor(k*3)],x,0,24,H_)}for(let i=0;i<W_/3;i++){const x=prtR(i,1,2)*W_,k=prtR(i,2,2);spR(q,k<.5?'rgba(30,28,30,.14)':'rgba(255,250,234,.08)',x,k*H_*.6,3+k*12,1.6)}
 spR(q,'#a5a194',0,0,W_,5);spR(q,'rgba(20,18,20,.4)',0,5,W_,1.4);for(let x=0;x<W_;x+=96)spR(q,'rgba(20,18,22,.42)',x,5,1.6,H_);
 const L=H_*.56;for(let x=0;x<W_;x+=4){const k=dsrN(x+x0,3,30,5531);spR(q,'rgba(44,58,44,.75)',x,L+k*12-6,4,H_);spR(q,'rgba(20,30,28,.6)',x,L+16+k*9,4,H_);if(prtR(x,3,3)<.3)spR(q,'rgba(74,96,54,.75)',x,L+k*12-5,3,5+k*12)}for(let i=0;i<W_/16;i++){const x=prtR(i,5,4)*W_;spR(q,'rgba(92,60,38,.22)',x,6,2.2,10+prtR(i,6,4)*L)}
 for(let x=52;x<W_-40;x+=148){const n=2;for(let i=0;i<n;i++){const y=12+i*20;q.lineWidth=5.6;q.strokeStyle='#17161a';q.beginPath();q.ellipse(x,y+9,10,9.4,0,0,7);q.stroke();q.lineWidth=1.2;q.strokeStyle='rgba(150,150,158,.5)';q.beginPath();q.arc(x,y+9,11.6,3.6,5.6);q.stroke()}spR(q,'#4a4640',x-.8,0,1.6,12)}
 for(let x=118;x<W_-30;x+=444){for(const d of[0,13])spR(q,'#b8862c',x+d,0,2.6,H_*.9);for(let y=6;y<H_*.9;y+=8)spR(q,'#8d6a28',x,y,15,2)}});
function prtWallDraw(S,g,c,t){for(const e of S.E){if(e.rk)continue;const{a,b,n}=e;if((c.x-a[0])*n[0]+(c.y-a[1])*n[1]<=1)continue;if(Math.max(a[0],b[0])<cam.x-90||Math.min(a[0],b[0])>cam.x+W+90||Math.max(a[1],b[1])<cam.y-90||Math.min(a[1],b[1])>cam.y+H+40)continue;
  if(Math.abs(a[1]-b[1])<1&&n[1]>0){const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]);prtStrip(g,c,prtQuayTx(x0,x1-x0,-S.hw),x0,x0,x1,a[1],0,S.hw);prtFoam(g,c,x0,x1,a[1],S.hw,t);continue}
  const q=(p,h)=>c.pr(p[0],p[1],h),box=(h1,h0,col)=>{g.fillStyle=col;g.beginPath();pkmTrace(g,[q(a,h1),q(b,h1),q(b,h0),q(a,h0)]);g.fill()},L=pkmLt([n[0],n[1],0]);box(0,S.hw,pcSh('#7f7c72',L));box(S.hw*.55,S.hw,pcSh('#3e4c40',L));box(0,-2.6,pcSh('#a5a194',L));g.strokeStyle='rgba(20,18,22,.3)';g.lineWidth=1;g.beginPath();const m=Math.round(e.l/96);for(let i=1;i<m;i++){const p=[a[0]+(b[0]-a[0])*i/m,a[1]+(b[1]-a[1])*i/m],u=q(p,0),v=q(p,S.hw);g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1])}g.stroke();const u=q(a,S.hw),v=q(b,S.hw);g.strokeStyle='rgba(214,226,222,.34)';g.lineWidth=1.4;g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1]);g.stroke()}}
// the thin line where water meets a wall: it breathes, broken
function prtFoam(g,c,x0,x1,y,h,t){const s=1/(1-h/PVZ),Y=c.y+(y-c.y)*s+Math.sin(t*1.1+x0)*.7,a=Math.max(c.x+(x0-c.x)*s,cam.x-4),b=Math.min(c.x+(x1-c.x)*s,cam.x+W+4);if(b<=a||Y<cam.y-6||Y>cam.y+H+6)return;const o=c.x*(1-s);g.save();g.beginPath();g.moveTo(a,Y);g.lineTo(b,Y);g.setLineDash&&g.setLineDash([26,9,48,17,14,22]);g.lineDashOffset=a-o-Math.sin(t*.5)*6;g.strokeStyle='rgba(216,228,222,.5)';g.lineWidth=1.6;g.stroke();g.setLineDash&&g.setLineDash([18,40,30,26]);g.lineDashOffset=a-o+t*3;g.strokeStyle='rgba(196,214,210,.26)';g.lineWidth=1.2;g.translate(0,4);g.stroke();g.restore()}
// ---------- banks of rock ----------
// armour stones, as a tile: big blocks with a lit top and a dark foot, small ones between them
const prtRockT=()=>prtTx('rockt',256,256,(q,W_,H_)=>{spR(q,'#2f2e30',0,0,W_,H_);const C=['#6f6b65','#7b766e','#67645f','#847f75','#5e5b58'],st=[];for(let j=0;j<9;j++)for(let i=0;i<8;i++)st.push([i*32+(j%2?16:0)+(prtR(i,j,5)-.5)*14,j*29+(prtR(i,j,6)-.5)*12,12+prtR(i,j,7)*8,i+j*9]);for(const[x,y,r,k]of st)for(const dx of[0,-256])for(const dy of[0,-256])prtStone(q,x+dx,y+dy,r,C[k%5],k)});
// one stone seen from above and a little from the south: its top a ragged polygon, its south face darker, grain in 2 px cells
function prtStone(q,x,y,r,c,k){const n=7,P=Array.from({length:n},(_,i)=>{const a=i/n*6.283+prtR(k,i,8)*.7,e=r*(.78+prtR(k,i,9)*.36);return[x+Math.cos(a)*e*1.12,y+Math.sin(a)*e*.86]}),pg=(d,col)=>{q.fillStyle=col;q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]+d):q.moveTo(p[0],p[1]+d));q.closePath();q.fill()};pg(5,'rgba(14,13,16,.6)');pg(3.4,pcSh(c,.52));pg(1.6,pcSh(c,.68));pg(0,c);q.save();q.beginPath();P.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.clip();q.fillStyle=pcSh(c,1.16);q.beginPath();q.ellipse(x-r*.3,y-r*.36,r*.72,r*.42,-.3,0,7);q.fill();for(let i=0;i<r*2.2;i++){const u=prtR(k,i,10),v=prtR(k,i,11);q.fillStyle=u<.5?'rgba(20,18,22,.16)':'rgba(255,250,236,.13)';q.fillRect(Math.round(x+(u-.5)*r*2),Math.round(y+(v-.5)*r*1.6),2+u*3,1.6)}q.restore()}
const PRTRK={w:58,crest:16};
// the shore's stretches of rock: strips from the lip down to the water, their edge ragged. Points every 20 px: the lip, half way, the water's edge
function prtBanks(S){const L=[];let run=null;const push=()=>{if(run&&run.length>1)L.push({P:run});run=null},E=S.E;for(let i=0;i<E.length;i++){const e=E[i];if(!e.rk){push();continue}if(run&&Math.hypot(run[run.length-1].p[0]-e.a[0],run[run.length-1].p[1]-e.a[1])>3)push();run=run||[{p:e.a,n:e.n}];const m=Math.max(1,Math.round(e.l/20));for(let j=1;j<=m;j++)run.push({p:[e.a[0]+(e.b[0]-e.a[0])*j/m,e.a[1]+(e.b[1]-e.a[1])*j/m],n:e.n})}push();
 for(const B of L){const N=B.P.length;B.n=B.P.map((q,i)=>{let x=0,y=0;for(let k=-3;k<=3;k++){const p=B.P[Math.max(0,Math.min(N-1,i+k))];x+=p.n[0];y+=p.n[1]}const l=Math.hypot(x,y)||1;return[x/l,y/l]});const w=k=>B.P.map((q,i)=>{const e=k(i,q);return[q.p[0]+B.n[i][0]*e,q.p[1]+B.n[i][1]*e]});B.lip=w(()=>-4);B.mid=w((i,q)=>PRTRK.w*.42+(dsrN(q.p[0],q.p[1],40,5541)-.5)*16);B.wat=w((i,q)=>PRTRK.w+(dsrN(q.p[0],q.p[1],52,5542)-.5)*30);B.lt=B.n.map(n=>[pkmLt([n[0]*.55,n[1]*.55,.62]),pkmLt([n[0]*.62,n[1]*.62,.46])]);
  const X_=B.wat.concat(B.lip).map(p=>p[0]),Y=B.wat.concat(B.lip).map(p=>p[1]);B.bb=[Math.min(...X_)-20,Math.min(...Y)-20,Math.max(...X_)+20,Math.max(...Y)+30]}return L}
function prtBankDraw(S,g,c,t){for(const B of S.R){if(B.bb[2]<cam.x-60||B.bb[0]>cam.x+W+60||B.bb[3]<cam.y-60||B.bb[1]>cam.y+H+60)continue;const pt=PRTRK.pt||(PRTRK.pt=g.createPattern(prtRockT(),'repeat')),hw=S.hw,at=(P,h)=>P.map(p=>c.pr(p[0],p[1],h)),A=at(B.lip,0),M=at(B.mid,hw*.45),Z=at(B.wat,hw-1.5),wl=B.wat.map((p,i)=>{const m=B.mid[i],k=.14+Math.sin(t*.8+i*.5)*.035;return c.pr(p[0]+(m[0]-p[0])*k,p[1]+(m[1]-p[1])*k,hw)}),n=A.length;
  for(const[U,V,j]of[[A,M,0],[M,Z,1]]){for(let i=0;i<n-1;i++){if(!prtOnS(U[i],80)&&!prtOnS(V[i],80))continue;g.beginPath();pkmTrace(g,[U[i],U[i+1],V[i+1],V[i]]);g.fillStyle=pt;g.fill();const l=B.lt[i][j]*(j?.82:1.02);g.fillStyle=l<1?'rgba(14,16,22,'+Math.min(.62,(1-l)*1.05).toFixed(3)+')':'rgba(255,240,210,.06)';g.fill()}}
  // wet and weedy at the water, a broken white line
  const ln=(P,w,col,ds)=>{g.beginPath();let on=0;for(const p of P){if(!prtOnS(p,60)){on=0;continue}on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=1}g.setLineDash&&g.setLineDash(ds||[]);g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.stroke();g.setLineDash&&g.setLineDash([])};
  ln(wl.map((p,i)=>[p[0]-B.n[i][0]*7,p[1]-B.n[i][1]*7]),13,'rgba(30,40,30,.5)');ln(wl,2,'rgba(222,232,226,.55)',[22,8,40,14]);ln(wl.map((p,i)=>[p[0]+B.n[i][0]*6,p[1]+B.n[i][1]*6]),1.3,'rgba(204,220,216,.28)',[14,26,30,18])}}
// ---- the stones along the crest, standing up out of it: a few to a model, so that nobody walks through a flat picture of rocks ----
function prtRocks(g,P,o){if(!hwCan())return;const h=+po(o,'h',1),sd=Math.round(cmR(o,4,4)*900),L=cmPolyLen(P);let i=0;if(typeof PVPQ=='undefined'||!PVPQ)return;for(let s=0;s<L;s+=150){const K0=[];cmAlong(P,25,(x,y,a,q)=>{if(q>=s&&q<s+150)K0.push([x,y,a])});if(!K0.length)continue;const m=K0[K0.length>>1],K=pvpKit({x:m[0],y:m[1],a:0},0),ST=[];for(const[x,y,a]of K0)for(let j=0;j<2;j++){i++;const u=prtR(sd,i,20),r=10+u*11,of=(j?1:-1)*(5+prtR(sd,i,21)*9);ST.push([x-Math.sin(a)*of-m[0]+(prtR(sd,i,22)-.5)*12,y+Math.cos(a)*of-m[1],r,(6+prtR(sd,i,23)*13)*h,i])}
  ST.sort((a,b)=>a[1]-b[1]);for(const[x,y,r,z,k]of ST){prtBoulder(K,x,y,r,z,k);K.layer()}const M=K.done(22);M.low=0;pvpQueue(g,M)}}
function prtBoulder(K,s,t,r,h,k,C0){const n=8,C=C0||['#716d66','#7c776f','#696661','#858076'][k%4],{W3}=K.Fr,ring=(e,z)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283+prtR(k,i,24)*.45,q=r*e*(.84+prtR(k,i,25)*.3);return[s+Math.cos(a)*q,t+Math.sin(a)*q*.86,z]}),A=ring(1,0),B=ring(.94,h*.55),D=ring(.62,h),fc=(Q,l)=>{const u=[Q[1][0]-Q[0][0],Q[1][1]-Q[0][1],Q[1][2]-Q[0][2]],w=[Q[2][0]-Q[0][0],Q[2][1]-Q[0][1],Q[2][2]-Q[0][2]];let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const ln=Math.hypot(...N)||1;N=N.map(v=>v/ln);if(N[2]<0||Math.abs(N[2])<.02&&(Q[0][0]-s)*N[0]+(Q[0][1]-t)*N[1]<0)N=N.map(v=>-v);const lt=pkmLt(N);K.F.push({P:Q.map(p=>W3(...p)),n:K.Fr.V3(...N),nl:1,col:pcSh(C,lt*l)})};
 for(let i=0;i<n;i++){const j=(i+1)%n;fc([A[i],A[j],B[j],B[i]],.94)}K.layer();for(let i=0;i<n;i++){const j=(i+1)%n;fc([B[i],B[j],D[j],D[i]],1)}fc(D,1.06);for(let i=0;i<4;i++){const a=prtR(k,i,26)*6.283,q=r*.36*prtR(k,i,27),x=s+Math.cos(a)*q,y=t+Math.sin(a)*q*.8,e=1.4+prtR(k,i,28)*2.4;K.F.push({P:[W3(x-e,y-.8,h+.1),W3(x+e,y-.8,h+.1),W3(x+e,y+.8,h+.1),W3(x-e,y+.8,h+.1)],n:[0,0,1],nl:1,col:pcSh(C,i%2?.8:1.24)})}K.hide(A.map(p=>W3(p[0],p[1],0)),0,h);return K}
cmAddPath({id:'prtrocks',n:'Rocks along a shore (stones to climb nowhere; blocks walking)',cat:'barrier',w:26,fl:2,pri:-40,def:{o:{h:1}},opts:[['h','How high',[.4,2]]],f:prtRocks,coll(P,o,out){cmBoxesAlong(P,54,30,2,out)}});

// ================= the ship =================
// Her outline is a closed path (kind prthull): the ground inside is her deck; what shows below it is her side, painted once: the name, the line's letters, draught marks, rust, the red below the
// waterline. Options: t her name, h her home port, l the line's letters on her side; a, b where the name and the letters stand along her straight side (0 the stern … 1 the bow)
const PRTHC={deck:'#24303f',boot:'#7c2f2a',band:'#d8d3c4'};
function prtHullMake(H_,S){const o=H_.o,P=H_.P,n=P.length,T=[ao(o,'t','')||'NAMELESS',ao(o,'h','')||'',ao(o,'l','')||''],E=[];let A=0;for(let i=0,j=n-1;i<n;j=i++)A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const sg=A>0?1:-1;
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;E.push({a,b,l,n:[(b[1]-a[1])/l*sg,-(b[0]-a[0])/l*sg]})}
 const Bb=cmPolyBB(P);return{o,P,E,T,at:[ao(o,'a',.92),ao(o,'b',.5)],c:cmCol(o.c,PRTHC.deck),bb:[Bb.x0,Bb.y0,Bb.x1,Bb.y1],hw:S.hw}}
// her side as a picture w px long, h units deep (2 px to a unit): from x0 on her own ruler
const prtHullTx=(H_,x0,w,k)=>{const h=-H_.hw,T=H_.T,c=H_.c;return prtTx('hl|'+[H_.o.id,Math.round(x0),Math.round(w),k].join(),w,h*2,(q,W_,Z)=>{const dk=pcSh(c,.7),lt=pcSh(c,1.22),wl=Z*.7;spR(q,c,0,0,W_,Z);for(let x=0;x<W_;x+=6){const n=dsrN(x+x0,7,60,5551);if(n>.6)spR(q,'rgba(255,255,255,'+((n-.6)*.16).toFixed(3)+')',x,0,6,wl);else if(n<.4)spR(q,'rgba(0,0,0,'+((.4-n)*.4).toFixed(3)+')',x,0,6,wl)}
 // plates: long welds, a butt every now and then
 for(const y of[Z*.2,Z*.42,Z*.62]){spR(q,'rgba(0,0,0,.24)',0,y,W_,1.2);spR(q,'rgba(255,255,255,.08)',0,y+1.2,W_,1)}for(let x=-((x0%160+160)%160);x<W_;x+=160)for(let r=0;r<4;r++)spR(q,'rgba(0,0,0,.2)',x+(r%2)*80,r*Z*.21,1.2,Z*.21);
 // the red below, a pale band at the waterline, weed
 spR(q,PRTHC.boot,0,wl,W_,Z-wl);spR(q,PRTHC.band,0,wl-3,W_,3.4);for(let x=0;x<W_;x+=3){const n=dsrN(x+x0,1,24,5552);spR(q,'rgba(70,84,50,.55)',x,Z-5-n*9,3,14);if(n>.66)spR(q,'rgba(30,20,20,.3)',x,wl+2,3,(n-.6)*60)}
 // rust running down from the scuppers, scrapes from tugs and quays
 for(let i=0;i<W_/46;i++){const x=prtR(i+x0,1,30)*W_,l=Z*(.16+prtR(i,x0,31)*.5),b=2+prtR(i,x0,32)*3;for(let y=0;y<l;y+=3)spR(q,'rgba(148,78,40,'+(.5*(1-y/l)).toFixed(3)+')',x-b/2*(1-y/l*.5),y,b*(1-y/l*.5),3);spR(q,'#14161c',x-3,1.4,6,2.6)}for(let i=0;i<W_/60;i++){const x=prtR(i,x0,33)*W_,y=Z*(.3+prtR(i,x0,34)*.34);spR(q,'rgba(170,176,186,.2)',x,y,12+prtR(i,x0,35)*40,1.4);spR(q,'rgba(150,84,48,.26)',x+6,y+2,8+prtR(i,x0,36)*22,1.6)}
 spR(q,lt,0,0,W_,2);spR(q,'rgba(0,0,0,.35)',0,2,W_,1.2);void dk;if(k)k(q,W_,Z,wl,T)})};
// where along her straight side the letters stand
function prtHullDraw(H_,S,g,c,t){if(H_.bb[2]<cam.x-100||H_.bb[0]>cam.x+W+100||H_.bb[1]>cam.y+H+20||H_.bb[3]<cam.y-90)return;if(!H_.F)prtHullFaces(H_);
 for(const e of H_.F){const{a,b,n}=e;if((c.x-a[0])*n[0]+(c.y-a[1])*n[1]<=1)continue;const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]);if(x1<cam.x-80||x0>cam.x+W+80)continue;
  if(e.fl){prtStrip(g,c,e.tx,x0,x0,x1,a[1],0,S.hw);prtFoam(g,c,x0,x1,a[1],S.hw,t);continue}
  // a stretch of the bow or the stern: its picture in bands
  const T=e.tx,tw=T.width,th=T.height,N=8;for(let i=0;i<N;i++){const ha=S.hw*i/N,hb=S.hw*(i+1)/N,A=c.pr(a[0],a[1],ha),B=c.pr(b[0],b[1],ha),C=c.pr(a[0],a[1],hb),v=th/N;g.save();g.transform((B[0]-A[0])/tw,(B[1]-A[1])/tw,(C[0]-A[0])/v,(C[1]-A[1])/v,A[0],A[1]);g.drawImage(T,0,i*v,tw,v,-.4,-.3,tw+.8,v+.6);g.restore()}
  const lt=pkmLt([n[0],n[1],0]),q=[c.pr(a[0],a[1],0),c.pr(b[0],b[1],0),c.pr(b[0],b[1],S.hw),c.pr(a[0],a[1],S.hw)];if(lt<1){g.fillStyle='rgba(10,12,20,'+((1-lt)*.8).toFixed(3)+')';g.beginPath();pkmTrace(g,q);g.fill()}g.strokeStyle='rgba(216,228,222,.4)';g.lineWidth=1.5;g.beginPath();g.moveTo(q[3][0],q[3][1]);g.lineTo(q[2][0],q[2][1]);g.stroke()}}
function prtHullFaces(H_){const F=H_.F=[],bb=H_.bb,nm=H_.T[0],pt=H_.T[1]||'',ln=H_.T[2]||'';for(const e of H_.E){const fl=Math.abs(e.a[1]-e.b[1])<1&&e.n[1]>0;if(e.n[1]<-.75)continue;const f={a:e.n[1]*(e.b[0]-e.a[0])>0?e.a:e.b,b:e.n[1]*(e.b[0]-e.a[0])>0?e.b:e.a,l:e.l,n:e.n,fl};
  // (a, b: from its left to its right as one looks at it)
  if(Math.abs(e.n[1])<.2){const L=e.n[0]<0;f.a=(e.a[1]<e.b[1])===L?e.a:e.b;f.b=f.a===e.a?e.b:e.a}
  if(fl){const x0=Math.min(e.a[0],e.b[0]);f.tx=prtHullTx(H_,0,e.l,(q,W_,Z,wl)=>{const big=(t,x,w,s)=>{q.globalAlpha=.94;kpText(q,t,x,Z*.36,w,s,'#e6e1d2','Arial Black, Impact, Arial, sans-serif');q.globalAlpha=1};if(ln)big(ln,W_*H_.at[1],Math.min(260,W_*.4),Z*.42);
    // her name forward, the load line, the draught marks, tugs' push points
    q.save();q.translate(W_*H_.at[0],Z*.27);q.scale(1,2.2);kpText(q,nm,0,0,184,Z*.16,'#efe9d8','Arial Black, Impact, Arial, sans-serif');q.restore();for(const x of[70,W_-16])for(let i=0;i<5;i++)spPix(q,String(10-i*2),x,Z*.5+i*Z*.1,i>1?'#e6d8c8':'#d8d3c4',2,'c');q.strokeStyle='#e6e1d2';q.lineWidth=2;q.beginPath();q.arc(W_*.2,Z*.52,8,0,7);q.moveTo(W_*.2-14,Z*.52);q.lineTo(W_*.2+14,Z*.52);q.stroke();for(const u of[.1,.33,.72,.93]){const x=W_*u;spR(q,'#e6e1d2',x-9,wl-22,18,3);spR(q,'#e6e1d2',x-1.5,wl-22,3,14);spPix(q,'TUG',x,wl-32,'#e6e1d2',1,'c')}});void x0}
  else if(Math.abs(e.n[1])<.2&&e.n[0]<0&&e.l>120)f.tx=prtHullTx(H_,900,e.l,(q,W_,Z)=>{kpText(q,nm,W_/2,Z*.24,W_-30,Z*.2,'#efe9d8','Arial Black, Impact, Arial, sans-serif');kpText(q,pt,W_/2,Z*.46,W_-90,Z*.13,'#efe9d8','Arial, sans-serif')});
  else f.tx=prtHullTx(H_,e.a[0],Math.max(8,e.l),0);F.push(f)}void bb;H_.F.sort((a,b)=>a.a[1]+a.b[1]-b.a[1]-b.b[1])}
function prtHullShade(g,H_,S,pr){if(H_.bb[2]<cam.x-160||H_.bb[0]>cam.x+W+160)return;const s=-S.hw,P=H_.P.map(p=>pr(p[0]+PVSK[0]*s*1.1,p[1]+PVSK[1]*s*1.1+26,S.hw));g.fillStyle='rgba(6,14,20,.42)';g.beginPath();pkmTrace(g,P);g.fill();const Q=H_.P.map(p=>pr(p[0],p[1]+10,S.hw));g.fillStyle='rgba(6,12,18,.4)';g.beginPath();pkmTrace(g,Q);g.fill()}
// her deck, on the ground's picture (the lines and hatches are paths and areas of the map)
function prtHull(g,P,o){cmFillPoly(g,P,'#74463d');if(!hwCan())return;prtGround(g,P,{x:o.x,y:o.y,o:{s:'deck',e:0,b:'none'}});const Q=prtRing(P).concat([P[0]]);cmLine(g,Q,18,'rgba(24,16,20,.28)','butt');cmLine(g,Q,9,'#3d4a58','butt');cmLine(g,Q,2,'rgba(230,236,240,.3)','butt')}
cmAddPath({id:'prthull',n:'Ship’s hull (her deck is ground)',cat:'shape',closed:1,sharp:1,pri:-119,def:{c:PRTHC.deck,o:{t:'NAMELESS',h:'PORT MORTEM',l:''}},opts:[['t','Her name',null],['h','Home port',null],['l','Letters on her side',null],['a','Where the name stands (stern 0 … bow 1)',[0,1]],['b','Where the letters stand',[0,1]]],f:prtHull});

// ================= gangways, docks, the barge =================
// Areas over the water (walk: 1: people may walk there); every frame their shade on the water, their sides and their own top over it. PRTDK[kind](o) → {tx: the top's picture, th: how thick it
// is, c: its colour, leg: how it stands (pile, float, none)}
const PRTDK={};
function prtDeckMake(a,S,d){const k=PRTDK[a.a](a,d);return Object.assign({x0:a.x,y0:a.y,x1:a.x+a.w,y1:a.y+a.h,a,hw:S.hw},k)}
function prtDeckShade(g,q,S,pr){const s=-S.hw,P=[[q.x0,q.y0],[q.x1,q.y0],[q.x1,q.y1],[q.x0,q.y1]].map(p=>pr(p[0]+PVSK[0]*s*1.2,p[1]+PVSK[1]*s*1.2,S.hw));g.fillStyle='rgba(6,12,20,.44)';g.beginPath();pkmTrace(g,P);g.fill()}
function prtDeckSides(g,c,q,S,all){const pr=c.pr,hw=S.hw,F=[];if(c.y>q.y1)F.push([[q.x0,q.y1],[q.x1,q.y1],0,1]);if(c.y<q.y0)F.push([[q.x1,q.y0],[q.x0,q.y0],0,-1]);if(c.x<q.x0)F.push([[q.x0,q.y0],[q.x0,q.y1],-1,0]);if(c.x>q.x1)F.push([[q.x1,q.y1],[q.x1,q.y0],1,0]);
 for(const[a,b,nx,ny]of F){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],pt=(s,z)=>[a[0]+u[0]*s+nx*z,a[1]+u[1]*s+ny*z],at=(s,h)=>{const p=pt(s,0);return pr(p[0],p[1],h)},box=(s0,s1,h0,h1,col)=>{g.fillStyle=col;g.beginPath();pkmTrace(g,[at(s0,h1),at(s1,h1),at(s1,h0),at(s0,h0)]);g.fill()},lt=pkmLt([nx,ny,0]),
   // (only where there is water before it: not where it meets the quay, the hull or another deck)
   wet=s=>{const p=pt(s,6);return cmPolyIn(S.P,p[0],p[1])&&!all.some(k=>k!==q&&p[0]>k.x0&&p[0]<k.x1&&p[1]>k.y0&&p[1]<k.y1)},st=q._w||(q._w={}),k=nx+','+ny,W_=st[k]||(st[k]=Array.from({length:Math.ceil(l/20)},(_,i)=>wet(Math.min(l-1,i*20+10))));
  for(let i=0;i<W_.length;i++){if(!W_[i])continue;const s0=i*20,s1=Math.min(l,s0+20),m=pt(s0,0);if(m[0]<cam.x-80||m[0]>cam.x+W+80||m[1]<cam.y-80||m[1]>cam.y+H+80)continue;
   if(q.leg=='float'){box(s0,s1,hw,-q.th,pcSh(q.c2||'#4a4f55',lt*.8));box(s0,s1,hw,hw+4,'rgba(20,34,34,.6)')}else if(q.leg=='pile')box(s0,s1,hw,-q.th,'rgba(10,18,26,.72)');
   box(s0,s1,-q.th,0,pcSh(q.c,lt*.66+.04));box(s0,s1,-1.8,0,pcSh(q.c,lt*1.06+.06));if(q.leg=='pile'){box(s0+.2,s0+1.2,-q.th,0,'rgba(18,14,12,.4)');if(i%3==1){box(s0+6,s0+15,hw,-q.th+1,pcSh('#6a5238',lt*.72));box(s0+6,s0+8.6,hw,-q.th+1,pcSh('#8a6c4a',lt*.95));box(s0+6,s0+15,hw,hw+7,'rgba(50,66,44,.8)');g.globalAlpha=.3;box(s0+6,s0+15,hw*1.5,hw,'#2a2c26');g.globalAlpha=1}}
   if(q.leg=='float'&&i%5==2){const e=at(s0+10,-q.th*.6);g.fillStyle='#151418';g.beginPath();g.ellipse(e[0],e[1]+2,7,6,0,0,7);g.fill();g.strokeStyle='rgba(160,160,168,.4)';g.lineWidth=1.2;g.beginPath();g.arc(e[0],e[1]+2,6.4,3.4,5.6);g.stroke()}}}}
// planks across or along, their gaps, their nails, a dark edge board
const prtPlank=(q,W_,H_,c,al,sd,pw=11)=>{const n=Math.round((al?H_:W_)/pw),s=(al?H_:W_)/n;spR(q,'#1c1512',0,0,W_,H_);for(let i=0;i<n;i++){const k=prtR(i,sd,40),im=al?cgpWd(W_,s-1.3,pcSh(c,.82+k*.34),i+sd,0):cgpWd(s-1.3,H_,pcSh(c,.82+k*.34),i+sd,1);al?q.drawImage(im,0,i*s+.6):q.drawImage(im,i*s+.6,0);for(const e of[6,(al?W_:H_)-8])al?spR(q,'rgba(20,14,12,.6)',e,i*s+s/2,1.6,1.6):spR(q,'rgba(20,14,12,.6)',i*s+s/2,e,1.6,1.6);if(k<.1)al?spR(q,'rgba(74,92,56,.4)',prtR(i,sd,41)*W_*.7,i*s+1,40+k*200,s-3):spR(q,'rgba(74,92,56,.4)',i*s+1,prtR(i,sd,41)*H_*.7,s-3,40+k*200)}};
PRTDK.prtdock=a=>{const s=ao(a,'s','wood'),c=cmCol(a.c,s=='wood'?'#8b7050':'#8f8b80'),W_=a.w,H_=a.h,sd=Math.round(a.x*3+a.y);if(s=='wood')return{th:9,c,leg:'pile',tx:prtTx('dk|'+[a.x,a.y,W_,H_,c].join(),W_,H_,q=>{prtPlank(q,W_,H_,c,W_<H_,sd,12);for(const[x,y,w,h]of[[0,0,W_,5],[0,H_-5,W_,5],[0,0,5,H_],[W_-5,0,5,H_]]){spR(q,pcSh(c,.74),x,y,w,h)}spR(q,'rgba(255,240,214,.2)',0,0,W_,1.4)})};
 if(s=='float')return{th:10,c,c2:'#3f4a52',leg:'float',tx:prtTx('dk|'+[a.x,a.y,W_,H_,s].join(),W_,H_,q=>{const lg=W_>=H_,n=Math.max(1,Math.round((lg?W_:H_)/112)),L=(lg?W_:H_)/n;for(let i=0;i<n;i++){const x=lg?i*L:0,y=lg?0:i*L,w=lg?L:W_,h=lg?H_:L;spR(q,'#6e6b63',x,y,w,h);for(let k=0;k<w*h/90;k++)spR(q,prtR(k,i+sd,42)<.5?'rgba(24,24,28,.14)':'rgba(255,250,236,.12)',x+prtR(k,i,43)*w,y+prtR(k,i,44)*h,3,1.4);spR(q,'rgba(255,250,236,.2)',x+1,y+1,w-2,1.4);spR(q,'#1c1b1f',lg?x+L-2:x,lg?y:y+L-2,lg?2:w,lg?h:2)}for(const[x,y,w,h]of lg?[[0,0,W_,6],[0,H_-6,W_,6]]:[[0,0,6,H_],[W_-6,0,6,H_]]){spR(q,'#7a5c3c',x,y,w,h);spR(q,'rgba(255,236,206,.2)',x,y,lg?w:1.4,lg?1.4:h)}})};
 return{th:13,c,leg:'pile',tx:prtTx('dk|'+[a.x,a.y,W_,H_,s].join(),W_,H_,q=>{const f=PRTG.quay;for(let y=0;y<H_;y+=32)for(let x=0;x<W_;x+=32)f(q,x,y,Math.floor(a.x/32)+(x>>5),Math.floor(a.y/32)+(y>>5));for(const[x,y,w,h]of[[0,0,W_,8],[0,H_-8,W_,8],[0,0,8,H_],[W_-8,0,8,H_]]){spR(q,'#a9a598',x,y,w,h)}q.strokeStyle='rgba(28,26,30,.4)';q.lineWidth=1.2;q.strokeRect(8,8,W_-16,H_-16)})}};
// a gangway: s gang (aluminium treads between rails), plate (a steel hatch cover lying across), ramp (a stern ramp with ribs)
PRTDK.prtgang=a=>{const s=ao(a,'s','gang'),W_=a.w,H_=a.h,ns=H_>W_;return{th:s=='gang'?8:11,c:s=='gang'?'#8d949b':s=='ramp'?'#5a6068':'#62766d',leg:'none',tx:prtTx('gw|'+[s,W_,H_,a.x].join(),W_,H_,q=>{const n=Math.round((ns?H_:W_)/10),st=(ns?H_:W_)/n;
 if(s=='gang'){spR(q,'#7f868d',0,0,W_,H_);for(let i=0;i<n;i++){const k=prtR(i,W_,45);ns?(spR(q,k<.2?'#747b82':'#8a9198',5,i*st,W_-10,st-2.4),spR(q,'rgba(16,18,24,.6)',5,i*st+st-2.4,W_-10,2.4),spR(q,'rgba(255,255,255,.28)',5,i*st,W_-10,1.2)):(spR(q,k<.2?'#747b82':'#8a9198',i*st,5,st-2.4,H_-10),spR(q,'rgba(16,18,24,.6)',i*st+st-2.4,5,2.4,H_-10),spR(q,'rgba(255,255,255,.28)',i*st,5,1.2,H_-10))}for(const e of[0,1])ns?(spR(q,'#a9b0b6',e?W_-6:0,0,6,H_),spR(q,'rgba(16,18,24,.4)',e?W_-6:5,0,1.2,H_)):(spR(q,'#a9b0b6',0,e?H_-6:0,W_,6),spR(q,'rgba(16,18,24,.4)',0,e?H_-6:5,W_,1.2))}
 else{const f=s=='ramp'?prtDeckP(['#4f555d','#555c64','#5c636b','#636a72'],8,8,5381,{tr:1}):PRTG.hatch;for(let y=0;y<H_;y+=32)for(let x=0;x<W_;x+=32)f(q,x,y,(x>>5)+1,(y>>5)+1);for(const[x,y,w,h]of[[0,0,W_,6],[0,H_-6,W_,6],[0,0,6,H_],[W_-6,0,6,H_]])spR(q,'rgba(20,24,28,.34)',x,y,w,h);if(s=='ramp')for(let i=1;i<n/2;i++)ns?spR(q,'rgba(220,226,232,.16)',8,i*20,W_-16,3):spR(q,'rgba(220,226,232,.16)',i*20,8,3,H_-16);else{for(const[x,y]of[[12,12],[W_-24,12],[12,H_-24],[W_-24,H_-24]]){spR(q,'#2a2c30',x,y,12,12);spR(q,'#8f959c',x+3,y+3,6,6)}for(let i=0;i<14;i++)spR(q,'rgba(150,84,48,.4)',prtR(i,3,46)*W_,prtR(i,4,46)*H_,6+prtR(i,5,46)*20,2)}
  for(let i=0;i<W_/14;i++)for(const y of ns?[2,H_-8]:[])spR(q,i%2?'#d9a82c':'#26242a',i*14,y,14,6);if(!ns)for(let i=0;i<H_/14;i++)for(const x of[2,W_-8])spR(q,i%2?'#d9a82c':'#26242a',x,i*14,6,14)}})}};
// the barge: a flat steel box that floats, tyres along her sides
PRTDK.prtbarge=a=>({th:16,c:'#6b4038',c2:'#33363c',leg:'float',tx:prtTx('bg|'+[a.x,a.y,a.w,a.h].join(),a.w,a.h,q=>{const f=prtDeckP(['#4d4643','#554d49','#5d544f','#655b55'],4,3,5391,{tr:1});for(let y=0;y<a.h;y+=32)for(let x=0;x<a.w;x+=32)f(q,x,y,x>>5,y>>5);for(const[x,y,w,h]of[[0,0,a.w,7],[0,a.h-7,a.w,7],[0,0,7,a.h],[a.w-7,0,7,a.h]]){spR(q,'#7a463c',x,y,w,h)}spR(q,'rgba(255,230,210,.25)',0,0,a.w,1.4);for(const[x,y]of[[20,20],[a.w-34,20],[20,a.h-34],[a.w-34,a.h-34]]){q.fillStyle='#232228';q.beginPath();q.arc(x+7,y+7,8,0,7);q.fill();q.strokeStyle='#8a8f96';q.lineWidth=2;q.stroke()}})});
const prtFlat=(g,o)=>{try{const k=PRTDK[o.a](o,PVMD);g.drawImage(k.tx,o.x,o.y)}catch(e){prtSay('deck',e)}};
cmAddArea({id:'prtdock',n:'Port dock (walkable over water: planks, concrete, floats)',cat:'build',fl:null,walk:1,def:{w:90,h:320,c:'#8b7050',o:{s:'wood'}},opts:[['s','Made of',[['wood','Planks on piles'],['stone','Concrete on piles'],['float','Floats']]]],min:[40,40],pri:-96,f:prtFlat});
cmAddArea({id:'prtgang',n:'Gangway to a ship (treads, a hatch cover, a stern ramp)',cat:'build',fl:null,walk:1,def:{w:104,h:130,o:{s:'gang'}},opts:[['s','Kind',[['gang','Aluminium gangway'],['plate','Hatch cover lying across'],['ramp','Stern ramp']]]],min:[40,40],pri:-95,f:prtFlat});
cmAddArea({id:'prtbarge',n:'Barge (a flat deck to walk on, afloat)',cat:'build',fl:null,walk:1,def:{w:420,h:120,o:{}},opts:[],min:[60,60],pri:-97,f:prtFlat});

// ================= put together when the map's view is made =================
const PRTMKS=[];   // what the other parts do then: f(V, d)
{const m0=pvMake;pvMake=function(d){const V=m0(d);if(V&&prtOn(d)&&hwCan()){try{V.PRT=(d.paths||[]).filter(p=>p.p=='prtsea').map(o=>prtSeaMake(o,d))}catch(e){prtSay('basin',e)}for(const f of PRTMKS)try{f(V,d)}catch(e){prtSay('make',e)}for(const m of V.PP)if(m.v3)foFew(m.v3);
  // what hangs over people: the lower first (the cranes' portals, girders, mast, trolley)
  const ov=V.PP.filter(m=>m.v3&&m.v3.ov),z=m=>m.v3.oz!=null?m.v3.oz:m.v3.h0||0;if(ov.length)V.PP=V.PP.filter(m=>!(m.v3&&m.v3.ov)).concat(ov.sort((a,b)=>z(a)-z(b)||a.y2-b.y2))}return V}}
// ---------- the pictures' memory ----------
// Four cranes, two gantries and the ship's boxes are big pictures, and the ground's own is the biggest a map can have: here they are let go of a little sooner than elsewhere (PVMEM, perspective-models.js;
// as Lost Vegas does), so that a phone's browser stays well under what it can hold
const PRTMEM={mb:112,age:12};
{const s0=pvMemSweep;pvMemSweep=function(t){if(!prtIs())return s0(t);const M=PVMEM,a=M.mb,b=M.age;M.mb=PRTMEM.mb;M.age=PRTMEM.age;try{return s0(t)}finally{M.mb=a;M.age=b}}}
