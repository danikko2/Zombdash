//# world/map-list-and-pathfinding.js — The map list (MP), build() to load a map, zombie pathfinding flow field, wall push-out
const MP=[{n:"Dave's House",d:'Two houses in the woods, country road, cornfield, sunset',f:()=>bimBuild(0)},{n:'Warehouse',d:'Shelves, containers, 4 doors',f:()=>bimBuild(1)},{n:'Graveyard',d:'Chapel, glowing mausoleum, crypt, open graves',f:()=>bimBuild(2)},{n:'School',d:'Halls, classrooms, cafeteria',f:()=>bimBuild(3)},{n:'Old West',d:'A frontier town of several streets: saloon, bank, stables, the railroad',f:()=>bimBuild(4)},{n:'Pearly Gates',d:'A perfect, empty neighborhood behind white walls, half of it still a building site',f:()=>bimBuild(5)},{n:'Military Base',d:'A secret desert airbase behind its fence: hangars, runway, what they kept',f:()=>bimBuild(6)},{n:'Campground',d:'Dusk: mess hall last stand, cabins, waterfront, amphitheater',f:()=>bimBuild(7)},{n:'Deadway Highway',d:'Jammed interstate, wrecks, emergency scene',f:()=>bimBuild(8)},{n:'Haunted Mansion',d:'Old mansion, portraits, statues, candles',f:()=>bimBuild(9)},{n:'Enchanted Forest',d:'Night woods, a trail looping round, the witch\'s log cabin',f:()=>bimBuild(10)},{n:'Urban Outskirts',d:'Sunrise: overpass camp, motel, boarded-up holdouts',f:()=>bimBuild(11)},{n:'City Park',d:'Midday: ponds, playground, courts, skate park, dog park',f:()=>bimBuild(12)},{n:'Downtown Zombville',d:'Sunrise, towers, the stadium and the hospital, checkpoints',f:()=>bimBuild(13)},{n:'Hometown Market',d:'Aisles, freezers, loading docks, parking lot',f:()=>bimBuild(14)},{n:'Main Street',d:'Shops, city hall, police + fire stations',f:()=>bimBuild(15)},{n:'Black Iron Foundry',d:'Furnaces, molten metal, cranes, a truck bay',f:()=>bimBuild(16)},{n:'Zombville Stadium',d:'The field turned treatment center, overrun',f:()=>bimBuild(17)},{n:'Zombville General',d:'The hospital, overrun: the way out is the roof',f:()=>bimBuild(18)},{n:'Lost Vegas',d:'A desert city of casinos and neon, the lights still on',f:()=>bimBuild(19)},{n:'Last Stop Junction',d:'A railroad junction in the woods: switches, freight cars, sorting sheds',f:()=>bimBuild(20)},{n:'Port Mortem',d:'A container port: cranes, a ship to walk on, the railroad, a small harbor behind the boxes',f:()=>bimBuild(21)},{n:'Jones Farm',d:'A farm down the road from Dave: tall corn, a red barn, a farmhouse',f:()=>bimBuild(22)},{n:'Landfall',d:'An island village on a white beach: gardens, rainforest trails, a road up the hill',f:()=>bimBuild(23)},{n:'Temple of Nobody',d:'Night in the rainforest: rope bridges, a flooded temple, statues without a face',f:()=>bimBuild(24)},{n:'Overtime Quarry',d:'A granite quarry and its workers\' camp in the noon sun: pits, belts, blasting, bunkhouses',f:()=>bimBuild(25)},{n:'Cinder Crown',d:'The rim and the crater at dusk: ash, a lake of lava, and it is rising',f:()=>bimBuild(26)},{n:'Iron Throat',d:'The secret base under the volcano, upper half: a raid, not waves. Garrison, armory, reactors',f:()=>bimBuild(27)},{n:'Day Zero',d:'The secret base, lower half: the laboratories where it all began',f:()=>bimBuild(28)}];
function build(){bgFree();WW=1800;WH=1800;WL=[];TR=[];SM=[];sk=[];NOGO=[];CMOB=null;const cd=cmIs(mapId)&&cmDocOf(mapId);if(!cd&&!MP[mapId])mapId=0;vRec.on=1;vRec.L=[];vRec.busy=0;vehWrap();try{if(cd)cmBuild(cd);else MP[mapId].f()}finally{vRec.on=0}HS.VH=vRec.L;mkSurf();bgLow();bnPlace();zsReset()}
// the first build runs in world/builtin-maps.js, once the Suburb's map file and the kit are loaded
// the walking-distance maps zombies follow (fd; in split screen one per player, p.fd), refreshed about 7 times a second.
// With a background thread (world/pathfinding-worker.js) every map is worked out there. Without one, split screen refreshes
// one player per call, so the cost is spread over the frames instead of landing on one. Returns when to call again.
let FLI=0;
// where the walk to a player starts. On a map with collision at the feet a player fits into gaps the 16 px grid counts as wall (between
// two pews, two parked trailers): deep in one there is no open square round them, so the walk leads to where they went in
function pfAt(p){if(!HS||!HS.FT||!bl)return p;const i=cl(p.x/gs|0,0,gw-1),j=cl(p.y/gs|0,0,gh-1),k=j*gw+i;
 if(!bl[k]||i>0&&!bl[k-1]||i<gw-1&&!bl[k+1]||j>0&&!bl[k-gw]||j<gh-1&&!bl[k+gw]){p.pfo={x:p.x,y:p.y,b:bl};return p}return p.pfo&&p.pfo.b===bl&&Math.hypot(p.pfo.x-p.x,p.pfo.y-p.y)<260?p.pfo:p}
function flow(){const L=MPn?PL.filter(p=>alive(p)):[P];if(!L.length||!P)return .15;if(pfAsk(L)&&PFW.ok)return .15;
 if(!MPn){const q=pfAt(P);bfs(fd,q.x,q.y);return .15}
 let fresh=0;for(const p of L)if(!p.fd||p.fd.length!==fd.length){p.fd=new Int16Array(fd.length);const q=pfAt(p);bfs(p.fd,q.x,q.y);fresh=1}if(fresh)return .15/L.length;
 FLI=(FLI+1)%L.length;const p=L[FLI],q=pfAt(p);bfs(p.fd,q.x,q.y);return .15/L.length}
// breadth-first walking distance from (px,py) in grid cells; diagonal steps only between two open sides.
// bfsCore has no game globals, so the background thread runs the same code.
function bfs(F,px,py){if(!BFQ||BFQ.length<gw*gh)BFQ=new Int32Array(gw*gh);bfsCore(F,BFQ,bl,gw,gh,cl(px/gs|0,0,gw-1),cl(py/gs|0,0,gh-1))}
let BFQ=null;
function bfsCore(F,q,bl,gw,gh,ci,cj){F.fill(-1);let h=0,t=0;const s0=cj*gw+ci;F[s0]=0;q[t++]=s0;
 // a player squeezed into a gap the path grid counts as wall (the grid keeps 9 px off walls, a player is 9 px wide): the walk
 // starts from the open squares round them too, so zombies still find the way instead of walking straight into the wall
 if(bl[s0]&&!(ci>0&&!bl[s0-1])&&!(ci<gw-1&&!bl[s0+1])&&!(cj>0&&!bl[s0-gw])&&!(cj<gh-1&&!bl[s0+gw]))
  for(let r=1,o=0;r<=2&&!o;r++)for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(i<0||j<0||i>=gw||j>=gh||Math.max(Math.abs(i-ci),Math.abs(j-cj))!=r)continue;const k=j*gw+i;if(!bl[k]&&F[k]<0){F[k]=r;q[t++]=k;o=1}}
 while(h<t){const c=q[h++],i=c%gw,j=(c-i)/gw,d=F[c]+1,L=i>0,R=i<gw-1,U=j>0,B=j<gh-1;let k;
  if(R){k=c+1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}if(L){k=c-1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}
  if(B){k=c+gw;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}if(U){k=c-gw;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}
  if(R&&B&&!bl[c+1]&&!bl[c+gw]){k=c+gw+1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}if(R&&U&&!bl[c+1]&&!bl[c-gw]){k=c-gw+1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}
  if(L&&B&&!bl[c-1]&&!bl[c+gw]){k=c+gw-1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}if(L&&U&&!bl[c-1]&&!bl[c-gw]){k=c-gw-1;if(F[k]<0&&!bl[k]){F[k]=d;q[t++]=k}}}}
function dirTo(z){let tx=P.x,ty=P.y;
if(z.x<0||z.x>WW||z.y<0||z.y>WH){tx=cl(z.x,4,WW-4);ty=cl(z.y,4,WH-4)}
else{const F=MPn&&P.fd&&P.fd.length===fd.length?P.fd:fd,i=cl(z.x/gs|0,0,gw-1),j=cl(z.y/gs|0,0,gh-1),c=F[j*gw+i];
// a zombie working itself free (zombies/unstuck.js) walks through the middle of each square of the path, which clears every wall
if(z.un>0&&c>0&&!bl[j*gw+i]&&z.uk!==j*gw+i){const cx=i*gs+gs/2,cy=j*gs+gs/2;if(Math.abs(z.x-cx)>3||Math.abs(z.y-cy)>3)return Math.atan2(cy-z.y,cx-z.x);z.uk=j*gw+i}
if(c!=0){let bd=c<0?1e9:c,bx=0,by=0,f=0;for(const[di,dj]of D){const a=i+di,b=j+dj;if(a<0||b<0||a>=gw||b>=gh)continue;const n=F[b*gw+a];if(n<0||n>=bd)continue;if(di&&dj&&(bl[j*gw+a]||bl[b*gw+i]))continue;bd=n;bx=a;by=b;f=1}
if(f){tx=bx*gs+gs/2;ty=by*gs+gs/2}}}
return Math.atan2(ty-z.y,tx-z.x)}
function push(o,r){for(const w of wlAt(o.x,o.y)){const nx=cl(o.x,w[0],w[0]+w[2]),ny=cl(o.y,w[1],w[1]+w[3]),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);if(d<r){if(d>.01){o.x+=dx/d*(r-d);o.y+=dy/d*(r-d)}else o.y-=r}}}
