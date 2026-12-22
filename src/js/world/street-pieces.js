//# world/street-pieces.js — Main Street in 2.5D (Dec 11, 2026; the owner: every Hometown map, everything standing up). With the
//# Warehouse and Market pieces, this adds what a town has: standees (a prop's own front-view picture standing upright as a board, its
//# silhouette for a shadow: signs, meters, mailboxes, crosses, lights, the scarecrow...), more fixtures and furniture built from their
//# pictures (PVMB), shop awnings sloping out from their walls, roof areas (a solid building seen from above: City Hall) standing as
//# blocks, the ambulance and the fire truck, tall grass, and the leaning trees (ytree, maple, deadtree, as the oaks). Kinds that also
//# stand on an approved 2.5D map are opt-in (WHMAPS).

// ---- a standee: the picture upright on the prop's base line (turned with the prop), both faces; its shadow its silhouette laid
// away from the light (short indoors). P: {y0: the picture's bottom row lifted off the ground (px)} ----
function whStandee(v,P){const o=v.o;if(!o||typeof pvMSprite!='function')return null;const s=pvMSprite(o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;
 const w=s.width,h=s.height-t0,tex=pvvMk(w,h,q=>q.drawImage(s,0,t0,w,h,0,0,w,h)),K=pvpKit(v,0),Fr=K.Fr,{W3,V3}=Fr,lift=P&&P.y0||0;
 for(const sg of[1,-1])K.F.push({P:[W3(-w/2,0,lift),W3(w/2,0,lift),W3(w/2,0,lift+h),W3(-w/2,0,lift+h)],n:V3(0,sg,0),col:'rgba(0,0,0,0)',bare:1,tex,O:W3(-w/2,0,lift+h),Ua:V3(1,0,0),Va:[0,0,-1]});
 const M=K.done(lift+h),sil=pvvMk(w,h,q=>{q.drawImage(tex,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#160c1c';q.fillRect(0,0,w,h)}),f=Fr.f,B=[v.x,v.y];
 M.bb=[B[0]-w/2-2,B[1]-h*.5,B[0]+w/2+2,B[1]+2];
 M.shadow=g=>{const k=whUnder(v.x,v.y)?.25:1,sx=PVSK[0]*k,sy=PVSK[1]*k;g.save();g.globalAlpha=k<1?.2:.28;g.transform(f[0],f[1],-sx,-sy,B[0]-f[0]*w/2+sx*(h+lift),B[1]-f[1]*w/2+sy*(h+lift));g.drawImage(sil,0,0);g.restore()};
 // what of it hides people: the solid parts of its picture (a sign's face, its post), not the box round it (depth-order.js dpRects)
 M.HX=()=>dpRects(tex).map(([x0,x1,r0,r1])=>({P:[W3(x0-w/2,-1,0),W3(x1-w/2,-1,0),W3(x1-w/2,1,0),W3(x0-w/2,1,0)],h0:lift+h-r1,h1:lift+h-r0,a:Math.max(6,(x1-x0)*(r1-r0))}));return M}
const whStd=P=>v=>whStandee(v,P);

// ---- a shop awning (awning): its own striped picture on a slope out from the shop's wall, 72 px up at the wall down to 56 at its edge,
// a valance under the edge ----
function whAwning(v){const o=v.o;if(!o)return null;const s=pvMSprite(o);if(!s)return null;const[a0,a1,t0,b1]=pvOpq(s,0,s.height);if(a1<0)return null;
 const w=a1-a0+1,h=b1-t0+1,tex=pvvMk(w,h,q=>q.drawImage(s,a0,t0,w,h,0,0,w,h)),F=whWallFace(v.x,v.y,60,1);if(!F)return null;const K=pvpKit({x:v.x,y:v.y,a:F.a},0),Fr=K.Fr,{W3,V3}=Fr;
 const T0=-F.d,T1=-F.d+26,H0=72,H1=56,n=(()=>{const a=26,b=H0-H1,l=Math.hypot(a,b);return V3(0,b/l,a/l)})(),mc=pvMCol(tex);
 K.F.push({P:[W3(-w/2,T0,H0),W3(w/2,T0,H0),W3(w/2,T1,H1),W3(-w/2,T1,H1)],n,col:mc,tex,O:W3(-w/2,T0,H0),Ua:V3(1,0,0),Va:pvvMul([0,(T1-T0),H1-H0],1/h)});
 whBox(K,-w/2,w/2,T1-.6,T1,H1-6,H1,pcSh(mc,.85),'#16111c');for(const sg of[-1,1])K.F.push({P:[W3(sg*w/2,T0,H0),W3(sg*w/2,T1,H1),W3(sg*w/2,T1,H1-6),W3(sg*w/2,T0,H1-6)],n:V3(sg,0,0),col:pcSh(mc,.7)});
 K.S.push({P:[W3(-w/2,T0,H0),W3(w/2,T0,H0),W3(w/2,T1,H1),W3(-w/2,T1,H1)]});const M=K.done(H0);M.wm=1;M.ov=1;return M}   // ov: overhead (drawn over people and cars, pvOverDraw)

// ---- a roof area (a solid building seen from above: kit-areas.js arRoof) standing as a block: its picture on top, walls of its second
// colour with two rows of windows, a door in the middle of the south face; City Hall (dome and columns) ----
const WHRH={flat:84,tower:160,brick:96,shingle:80,slate:100,metal:76};
function whRoofArea(g,o){if(!PVPQ||!pvOptOK(WHMAPS)||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,st=(o.o&&o.o.s)||'flat',H=WHRH[st]||90,c2=cmCol(o.c2,'#c8c0b0'),top=pvvMk(w,h,q=>{q.translate(-x,-y);arRoof(q,Object.assign({},o,{_pv:1}))}),K=pvpKit({x:x+w/2,y:y+h/2,a:0},w);
 const T=pvvMk(h,w,q=>{q.transform(0,1,1,0,0,0);q.drawImage(top,0,0)}),win=(len,door)=>whTx('ra|'+c2+'|'+len+'|'+H+'|'+door,len,H,(q,W_,H_)=>{spR(q,'#16111c',0,0,W_,H_);spR(q,c2,0,1,W_,H_-1);spR(q,pcSh(c2,.8),0,H_-8,W_,8);spR(q,pcSh(c2,1.1),0,1,W_,3);
  for(const r of[.22,.55])for(let wx=10;wx<W_-14;wx+=26){if(door&&r>.5&&Math.abs(wx+7-W_/2)<26)continue;spR(q,'#16111c',wx,H_*r,14,H_*.22);spR(q,'#3a4a5a',wx+1,H_*r+1,12,H_*.22-2);spR(q,'rgba(255,240,200,.18)',wx+1,H_*r+1,5,H_*.22-2)}
  if(door){spR(q,'#16111c',W_/2-14,H_*.58,28,H_*.42-8);spR(q,'#5a3a22',W_/2-13,H_*.58+1,12,H_*.42-10);spR(q,'#5a3a22',W_/2+1,H_*.58+1,12,H_*.42-10)}});
 whBox(K,0,w,-h/2,h/2,0,H,c2,'#16111c',{top:T,pt:win(w,1),nt:win(w,0),s0:win(h,0),s1:win(h,0)});return pvpQueue(g,K.done(H))}

// ---- the ambulance and the fire truck ----
function whAmb(v){return pvOptOK(WHMAPS)?whWagon(Object.assign({},v,{c:'#f4f4f0'}),Object.assign({},WHVAN,{L:Math.min(104,v.L||104),bar:2,stripe:'#d83a2e',win:[[.72,2.4],[.32,40]]})):null}
whAmb.opt=WHMAPS;
function whFire(v){if(!pvOptOK(WHMAPS))return null;const L=v.L||178,W=Math.min(v.W||48,46),R='#c8302a',Rd=pcSh(R,.72),CH='#c8ccd4',K=pvpKit(v,L),hb=12;
 for(const[s,dual]of[[24,1],[52,1],[L-30,0]])for(const sg of[1,-1]){const o=sg*(W/2-1),i=sg*(W/2-(dual?12:7));whWheel(K,s,Math.min(o,i),Math.max(o,i),11,11,sg,'#1b191d','#9aa0a8')}
 const side=whTx('ft|s|'+L,L-46,40,(q,w,h)=>{spR(q,R,0,0,w,h);for(let x=4;x<w-4;x+=24){spR(q,Rd,x,4,20,h-12);spR(q,'#a8aeb6',x+1,5,18,h-14);spR(q,'#6a6e76',x+9,h/2-3,2,6)}spR(q,'#f0e8c8',0,h-7,w,2);spR(q,Rd,0,h-4,w,4)});
 whBox(K,0,L-46,-W/2,W/2,hb,hb+40,R,'#16111c',{nt:side,pt:side});
 const cab=whTx('ft|c',44,46,(q,w,h)=>{spR(q,R,0,0,w,h);spR(q,'#16111c',w-20,4,18,16);spR(q,'#9ac8de',w-19,5,16,14);spR(q,'#16111c',4,4,12,16);spR(q,'#9ac8de',5,5,10,14);spR(q,'#f0e8c8',0,h-9,w,2);spR(q,Rd,0,h-6,w,6)});
 const fr=whTx('ft|f',W-4,46,(q,w,h)=>{spR(q,R,0,0,w,h);spR(q,'#16111c',3,3,w-6,17);spR(q,'#9ac8de',4,4,w/2-5,15);spR(q,'#9ac8de',w/2+1,4,w/2-5,15);spR(q,CH,6,h-20,w-12,10);for(let y=h-19;y<h-11;y+=2)spR(q,'#6a6e76',7,y,w-14,1);spR(q,'#f2e6b0',2,h-20,4,4);spR(q,'#f2e6b0',w-6,h-20,4,4)});
 whBox(K,L-46,L,-W/2+2,W/2-2,hb,hb+46,R,'#16111c',{nt:cab,pt:cab,s1:fr});whBox(K,L-40,L-30,-8,8,hb+46,hb+50,'#2a2a30','#16111c');for(const t of[-6,6])whBox(K,L-38,L-32,t-2,t+2,hb+50,hb+52,'#e83a2e','#e83a2e');
 for(const t of[-9,9])K.rod([4,t,hb+44],[L-50,t,hb+44],2.2,CH);for(let s=10;s<L-54;s+=10)K.rod([s,-9,hb+44],[s,9,hb+44],1.2,CH);for(const s of[6,L-52])K.rod([s,-9,hb+40],[s,-9,hb+44],1.6,'#6a6e76').rod([s,9,hb+40],[s,9,hb+44],1.6,'#6a6e76');
 whBox(K,L-1,L+2,-W/2+2,W/2-2,hb-3,hb+4,CH,'#8a9098');return K.done(hb+52)}
whFire.opt=WHMAPS;
Object.assign(PVVK,{amb:whAmb,fire:whFire});

// ---- fixtures and furniture from their own pictures: [split (fraction: the rows above it the top), depth, height, back] ----
Object.assign(PVMB,{officedesk:[.3,28,30,-28],bunk:[.95,52,40,-52],nstand2:[.3,12,20,-12],tseats:[.5,14,22,-14],tvs_s:[.15,14,22,-14],tvs_w:[.15,14,22,-14],toolbox:[.06,14,36,-14],
 rbooth:[.95,18,24,-18],hoserack:[.05,8,46,-8],dress_m:[.1,14,44,-14],dress_t:[.08,14,40,-14],bfplace:[.12,16,58,-16],doghouse:[.3,14,26,-14],g_round:[.05,8,30,-8],g_slab:[.9,8,4,-8],
 hay:[.5,12,20,-12],jack:[.4,6,14,-6],gear:[.05,12,60,-12],rdesk:[.3,18,32,-18],dropbox:[.1,12,40,-12],logpile:[.3,20,24,-20],gcab_t:[.04,14,42,-14],fbed:[.9,12,6,-12],ktable_s:[.95,20,24,-20],
 garageshelf:[.1,14,52,-14],popcorn:[.06,10,44,-10],ufrz:[.04,16,62,-16],vault:[.03,10,64,-10],airpump:[.05,10,48,-10],kcab_w:[.15,14,30,-14],kcab_m:[.15,14,30,-14],canoe:[.9,12,6,-12],
 piano:[.25,16,44,-16],fountd:[.2,10,34,-10],loco:[.08,42,66,-42],boxcar:[.05,40,64,-40],pump:[.08,12,48,-12],pillar:[.03,10,96,-10],bags:[.5,10,12,-10],jersey:[.5,10,18,-10],
 fbooth:[.06,16,64,-16],merry:[.9,40,8,-40],steeple:[.45,62,96,-62]});
for(const k of['officedesk','bunk','nstand2','tseats','tvs_s','tvs_w','toolbox','rbooth','hoserack','dress_m','dress_t','bfplace','doghouse','g_round','g_slab','hay','jack','gear','rdesk','dropbox','logpile','gcab_t','fbed','ktable_s',
 'garageshelf','popcorn','ufrz','vault','airpump','kcab_w','kcab_m','canoe','piano','fountd','loco','boxcar','pump','pillar','bags','jersey','fbooth','merry','steeple'])PVMK.add(k);
PVMOPT.jersey=WHMAPS;

// ---- standees, wall pictures, awnings, grass ----
const WHSTD=['pmeter','mail','stopsign','streetsign','schoolx','tlight','pricesign','cross','g_cross','g_obelisk','g_wide','cdl','scare','bigang','rrxing','rrxing2','shovel','umb','bstop','wtower','gazebo',
 'bchair','dtterm','tramp','wheelb','flagpole','ivp','hydrant','candle','stanch'];
for(const k of WHSTD)PVVP[k]={m:whStd(),d:0};for(const k of['flagpole','ivp','hydrant','candle','stanch'])PVVP[k].opt=WHMAPS;   // also at the School or Zombville General
Object.assign(PVVP,{awning:{m:whAwning,d:0},poster:{m:v=>whWallPic(v,{h0:34,m:30}),d:0},nameplate:{m:v=>whWallPic(v,{h0:70,m:40}),d:0},mirror:{m:v=>whWallPic(v,{h0:30,m:30}),d:0},
 tgrass:{m:v=>PVVP.tuft.m(v),d:2}});
// the young trees, maples and the dead tree lean like the oaks (perspective.js): opt-in, as Zombville General has maples
for(const k of['ytree','maple','deadtree'])PVTREEO[k]=WHMAPS;

// ---- the police car (black, white doors, the light bar) and the limousine (long, black, tinted) as sedans (whWagon); a police car
// also stands at Zombville General: opt-in ----
const WHSED={L:84,W:36,R:8,hb:9,Pb:[[0,9],[0,21],[1.5,24],[4,25.5],[18,26],[62,26.5],[76,25],[80.5,23],[84,20],[84,9]],E:{rear:0,hood:[3,5],front:8},
 Pc:[[21,26],[30,36.5],[33,38],[51,38],[54,36.5],[64,26.5]],cE:{roof:2,ws:4},win:[[.5,2.2]],wh:[15,15],doors:[42],chrome:1};
function whPolice(v){return pvOptOK(WHMAPS)?whWagon(Object.assign({},v,{c:'#1e1e24'}),Object.assign({},WHSED,{panel:['#f2f2ee',24,64],bar:1})):null}whPolice.opt=WHMAPS;
function whLimo(v){const L=v.L||150;return whWagon(Object.assign({},v,{c:cmCol(v.c,'#1a1a20')}),Object.assign({},WHSED,{L,Pb:[[0,9],[0,21],[1.5,24],[4,25.5],[18,26],[L-22,26.5],[L-8,25],[L-3.5,23],[L,20],[L,9]],
 Pc:[[21,26],[28,36],[31,37.5],[L-34,37.5],[L-31,36],[L-20,26.5]],win:[[.25,2],[.5,2],[.75,2]],tint:.85,doors:[40,L/2,L-46]}))}
Object.assign(PVVK,{police:whPolice,limo:whLimo});
// ---- a gas station or drive-thru canopy (canopy area) up on four posts: its picture on top, a fascia with its colour ----
function whCanopyArea(g,o){if(!PVPQ||!pvOptOK(WHMAPS)||typeof document=='undefined'||!document.createElement||!document.createElement('canvas').getContext('2d').getImageData)return 0;
 const{x,y,w,h}=o,c=cmCol(o.c,'#c0392b'),H=70,top=pvvMk(w,h,q=>{q.fillStyle='rgba(222,222,216,.86)';q.fillRect(0,0,w,h);q.fillStyle='rgba(0,0,0,.06)';for(let i=12;i<w;i+=24)q.fillRect(i,0,1,h);q.translate(-x,-y);arCanopy(q,Object.assign({},o,{_pv:1}))}),K=pvpKit({x:x+w/2,y:y+h/2,a:0},w);
 const T=pvvMk(h,w,q=>{q.transform(0,1,1,0,0,0);q.drawImage(top,0,0)}),fa=whTx('cn|'+c,40,8,(q,W_,H_)=>{spR(q,c,0,0,W_,H_);spR(q,'#f4f0e4',0,H_-2,W_,1);spR(q,pcSh(c,.7),0,H_-1,W_,1)});
 for(const s of[10,w-10])for(const t of[-h/2+10,h/2-10])K.box(s-3,s+3,t-3,t+3,0,H-8,'#d8d8d4','#b8bcc2');
 whBox(K,0,w,-h/2,h/2,H-8,H,c,'#16111c',{top:T,s0:fa,s1:fa,nt:fa,pt:fa});return pvpQueue(g,K.done(H))}
