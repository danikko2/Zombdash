//# world/sorting-pieces.js — the Warehouse's sorting room (Dec 12): its fixtures as library props with 3D models (spReg,
//# school-pieces.js): the scanner tunnel over a belt's end (cvtun3), the infeed slot in a wall (cvslot3), the sorting system monitor
//# on a wall (sortmon3), the sorting terminal (sterm3), an overhead light bar (sglamp3), a warning beacon (sgbeac3). The monitor,
//# terminal, tunnels and beacons read the room's state from the boss encounter (bosses/encounters.js, encState(): 'ok' working,
//# 'idle' stopped, 'err' the error, 'alarm' the breakout), so they turn red with it; without an encounter they show 'ok'.
// what the room's lights show now (a piece outside any encounter: working)
function srSt(v){return typeof encState=='function'?encState(v&&v.x,v&&v.y):'ok'}
const SRC={g:'#5fe36a',gD:'#2f8a3a',r:'#ff4a3a',rD:'#8a1a14',a:'#ffb02a',st:'#7c838c',stD:'#4a4e56',dk:'#1e2026'};
// a status lamp (one face, lit) on K at (s, t, h), its colour by the state
function srLamp(K,s,t,h,r,st,blink){const tt=(typeof performance!='undefined'?performance.now():0)/1000,on=st=='ok'||st=='idle'?SRC.g:Math.floor(tt*(blink||4))%2?SRC.r:SRC.rD,dim=st=='idle'?SRC.gD:on;
 K.box(s-r,s+r,t-r,t+r,h,h+r*1.6,dim,pvSh(dim,.75))}

// ---- the scanner tunnel (cvtun3): a steel hood over the last 28 px of a belt, dark inside with rubber flaps across both openings, a
// scan light bar on top (green; red in an error); boxes ride into it and are gone ----
function srTunnel(v){const K=pvpKit(v,28),G=SRC.st,Gd=SRC.stD,H=44,T=12;
 for(const t of[-T,T-3])K.box(0,28,t,t+3,0,H-8,G,Gd);K.box(-1,29,-T-1,T+1,H-8,H,pvSh(G,1.08),Gd);
 // the dark inside and the flaps, at each opening
 for(const s of[0,26]){K.box(s,s+2,-T+3,T-3,H-14,H-8,SRC.dk,SRC.dk);for(let i=0;i<5;i++){const t=-T+3+i*((2*T-6)/5);K.box(s+.5,s+1.5,t+.3,t+(2*T-6)/5-.3,26,H-14,'#2a2c32','#1a1c22')}}
 K.box(3,25,-3,3,H,H+2,'#3a3d44','#2a2c32');
 K.hook((g,pr,c,Z)=>{const st=srSt(v),D=pvvPainter(g,c,Z,pr),L=pvpKit(v,28),tt=performance.now()/1000;const col=st=='ok'?(Math.floor(tt*3)%2?SRC.g:'#9af0a0'):st=='idle'?SRC.gD:Math.floor(tt*5)%2?SRC.r:SRC.rD;
  L.box(5,23,-1.5,1.5,H+2,H+3.4,col,pvSh(col,.75));D.list(L.F)});
 return K.done(H+4)}
// ---- the infeed slot in a wall (cvslot3; on a wall, facing out): a steel frame with a caution border round a dark opening, rubber
// flaps hanging in it, at the height of a belt's top ----
function srSlot(v){const K=pvpKit(v,0),G=SRC.st,B=24,b0=16,b1=46,Y='#e0b830';
 K.box(-B/2-3,B/2+3,-3,1,b0-4,b1+4,G,SRC.stD);K.box(-B/2,B/2,1,1.6,b0,b1,SRC.dk,SRC.dk);
 for(let i=0;i<4;i++){const s=-B/2+i*B/4;K.box(s+.4,s+B/4-.4,1.6,2.2,b0,b1-6,'#2a2c32','#1a1c22')}
 for(let k=0;k<6;k++){const s=-B/2-3+k*((B+6)/6);if(k%2==0)K.box(s,s+(B+6)/6,1,1.4,b1+1,b1+4,Y,Y)}
 return K.done(b1+4)}
// ---- the sorting system monitor (sortmon3; on a wall, facing out): a wide screen in a steel bezel, high up: SORTING SYSTEM v3.4 and
// its three checks ticked (green), NO PACKAGES (amber) while the belts stand, ERROR (red, blinking) in the error and the alarm ----
const SRMON={};
function srMonPic(st,ph){const k=st+ph;if(SRMON[k])return SRMON[k];return SRMON[k]=pvvMk(80,36,(q,w,h)=>{const bg=st=='ok'||st=='idle'?'#0e2a1c':'#2a0e0e',fg=st=='ok'?'#7af08a':st=='idle'?'#e0c060':'#ff6a5a';
 q.fillStyle=bg;q.fillRect(0,0,w,h);q.fillStyle='rgba(255,255,255,.05)';for(let y=0;y<h;y+=2)q.fillRect(0,y,w,1);
 spPix(q,'SORTING SYSTEM V3.4',w/2,3,fg,1,'c');q.fillStyle=fg;q.fillRect(4,10,w-8,1);
 if(st=='ok'){const R=['SCAN','SORT','ROUTE'];R.forEach((s,i)=>{spPix(q,s,8,14+i*7,fg,1);if(i<2||ph)spPix(q,'+',w-14,14+i*7,fg,1)});
  // a box drawn beside the list
  q.strokeStyle=fg;q.strokeRect(36.5,15.5,12,10);q.beginPath();q.moveTo(36.5,15.5);q.lineTo(40.5,12.5);q.lineTo(52.5,12.5);q.lineTo(48.5,15.5);q.moveTo(52.5,12.5);q.lineTo(52.5,22.5);q.lineTo(48.5,25.5);q.stroke()}
 // nothing coming in: an empty box outline (dashed), the note blinking under it
 else if(st=='idle'){q.strokeStyle=fg;q.setLineDash&&q.setLineDash([2,2]);q.strokeRect(33.5,14.5,13,9);q.beginPath();q.moveTo(33.5,14.5);q.lineTo(37.5,11.5);q.lineTo(50.5,11.5);q.lineTo(46.5,14.5);q.moveTo(50.5,11.5);q.lineTo(50.5,20.5);q.lineTo(46.5,23.5);q.stroke();q.setLineDash&&q.setLineDash([]);
  if(ph)spPix(q,'NO PACKAGES',w/2,h-8,fg,1,'c')}
 else if(ph){spPix(q,'ERROR',w/2,14,fg,2,'c');spPix(q,st=='alarm'?'PRODUCTIVITY 0%':'NO PACKAGES',w/2,h-8,fg,1,'c')}
 else{spPix(q,'! ! !',w/2,16,fg,2,'c')}})}
function srMonitor(v){const K=pvpKit(v,0),W_=80,b0=40,b1=78;
 K.box(-W_/2-3,W_/2+3,-3,0,b0-3,b1+3,'#3a3d44','#2a2c32');for(const s of[-W_/4,W_/4])K.rod([s,-3,b1+3],[s,-3,b1+12],1.6,'#5a5e66');
 K.hook((g,pr,c,Z)=>{const st=srSt(v),tt=performance.now()/1000,ph=st=='ok'?Math.floor(tt/1.4)%2:Math.floor(tt*(st=='idle'?1:3))%2,D=pvvPainter(g,c,Z,pr),L=pvpKit(v,0);
  L.box(-W_/2,W_/2,0,.6,b0,b1,'#0e2a1c','#16181c',{pt:srMonPic(st,ph)});D.list(L.F);
  // its glow on the wall round it
  const a=pr(...L.Fr.W3(0,3,(b0+b1)/2));g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.16;const gr=g.createRadialGradient(a[0],a[1],4,a[0],a[1],46);gr.addColorStop(0,st=='ok'?'#7af08a':st=='idle'?'#e0c060':'#ff4a3a');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(a[0]-46,a[1]-46,92,92);g.restore()});
 return K.done(b1+12)}
// ---- the sorting terminal (sterm3): a steel pedestal with a slanted console on top, a screen and a keyboard on the slope (the screen
// faces the front: turn it 180 to face north), a status lamp ----
function srTerminal(v){const K=pvpKit(v,28),G=SRC.st,Gd=SRC.stD;
 K.box(4,24,-5,5,0,26,G,Gd).box(2,26,-7,7,26,29,pvSh(G,1.1),Gd);
 K.slab([[0,29],[28,29],[28,36],[0,42]],-8,8,'#5a6068','#3a3e46');
 K.hook((g,pr,c,Z)=>{const st=srSt(v),D=pvvPainter(g,c,Z,pr),L=pvpKit(v,28),tt=performance.now()/1000,sc=st=='ok'?(Math.floor(tt*2)%2?'#3aa85a':'#2f8a4a'):st=='idle'?'#6a6a3a':Math.floor(tt*4)%2?'#c03a2a':'#6a1a14';
  // the screen on the slope's back half, the keys on its front half (the slope rises toward its back, s 0)
  L.slab([[3,38.5],[13,35],[13,35.6],[3,39.1]],-6,6,sc,sc);L.slab([[15,34.3],[25,31],[25,31.5],[15,34.8]],-6,6,'#2a2c32','#2a2c32');D.list(L.F)});
 return K.done(44)}
// ---- an overhead light bar (sglamp3; on a wall, facing out): a steel housing high on the wall with a bright diffuser under it, its
// light thrown on the wall below ----
function srLight(v){const K=pvpKit(v,0),W_=46,h0=80;
 K.box(-W_/2,W_/2,-2,8,h0,h0+5,'#8a9098','#5a5e66').box(-W_/2+2,W_/2-2,-1,7,h0-1,h0,'#fff6d8','#e8dcb0');for(const s of[-W_/3,W_/3])K.rod([s,-2,h0+5],[s,-2,h0+14],1.2,'#5a5e66');
 K.hook((g,pr,c,Z)=>{const a=pr(...K.Fr.W3(0,6,h0-2));g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.22;const gr=g.createRadialGradient(a[0],a[1],2,a[0],a[1],40);gr.addColorStop(0,'#fff0c0');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(a[0]-40,a[1]-40,80,80);g.restore()});
 return K.done(h0+14)}
// ---- a warning beacon (sgbeac3; on a wall, facing out): a red dome on a bracket, dark until the alarm, then turning, its light
// sweeping the wall ----
function srBeacon(v){const K=pvpKit(v,0),h0=84;
 K.box(-4,4,-2,6,h0-4,h0,'#4a4e56','#2a2c32');
 K.hook((g,pr,c,Z)=>{const st=srSt(v),on=st=='alarm'||st=='err',tt=performance.now()/1000,D=pvvPainter(g,c,Z,pr),L=pvpKit({x:K.Fr.W3(0,2,0)[0],y:K.Fr.W3(0,2,0)[1],a:0},0);
  const k=on?.5+.5*Math.sin(tt*9):0;L.cyl(4,h0,h0+6,on?pvMix('#7a1a14','#ff5a4a',k):'#5a1a16',on?pvMix('#5a1210','#c83a2e',k):'#3a1210',10);D.list(L.F);
  if(on){const a=pr(...K.Fr.W3(0,3,h0+3));g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.18+.22*k;const gr=g.createRadialGradient(a[0],a[1],2,a[0],a[1],70);gr.addColorStop(0,'#ff4a3a');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(a[0]-70,a[1]-70,140,140);g.restore()}});
 return K.done(h0+8)}

spReg('cvtun3',{n:'Scanner tunnel (over a belt’s end)',cat:'industry',m:srTunnel,d:12,w:36,h:60,c:[28,22],sh:'in'});
spReg('cvslot3',{n:'Belt infeed slot (on a wall)',cat:'industry',m:srSlot,d:3,w:34,h:52,c:0,sh:'wall'});
spReg('sortmon3',{n:'Sorting system monitor (on a wall)',cat:'industry',m:srMonitor,d:3,w:90,h:80,c:0,sh:'wall'});
spReg('sterm3',{n:'Sorting terminal',cat:'industry',m:srTerminal,d:8,w:34,h:54,c:[28,14],sh:'in'});
spReg('sglamp3',{n:'Overhead light bar (on a wall)',cat:'lights',m:srLight,d:4,w:50,h:30,c:0,sh:'wall'});
spReg('sgbeac3',{n:'Warning beacon (on a wall)',cat:'lights',m:srBeacon,d:3,w:14,h:20,c:0,sh:'wall'});
