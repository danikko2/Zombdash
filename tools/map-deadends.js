// tools/map-deadends.js — finds dead ends and tight spots on a built-in map, from the game's own way-finding grid.
//   node tools/map-deadends.js <map number> [--png out.png] [--min 12] [--wide 2] [--html index.html] [--file other-map.json]
// (--file: that map file stands in for the built-in one, e.g. an older version to compare with)
// How: the map is built in the real game (headless); the grid of blocked cells (16 px) is cut into "rooms" (open ground at least
// --wide cells from any wall) joined by "doors" (narrower ground between them). A room, or a group of rooms, joined to the rest of
// the map by a single door and without a way off the map's edge is a dead end. Listed: outdoor dead ends by size (the ones a map
// maker should open up), indoor ones as a count (a room with one door is normal), and ground that can't be reached at all.
// --png draws it: blocked dark, open grey, outdoor dead ends red, indoor ones amber, their doors blue, unreachable ground purple.
const path=require('path'),fs=require('fs'),zlib=require('zlib'),H=require('./lib/headless');
const arg=n=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:null};
function analyse(G,o){o=o||{};const {gw,gh,gs,bl,roofs}=G,N=gw*gh,MIN=o.min||12,WIDE=o.wide||2,free=i=>!bl[i];
 const nb=(i,f)=>{const x=i%gw,y=(i/gw)|0;if(x>0)f(i-1);if(x<gw-1)f(i+1);if(y>0)f(i-gw);if(y<gh-1)f(i+gw)};
 // reachable ground: the biggest connected piece
 const comp=new Int32Array(N).fill(-1);let nc=0;const size=[];
 for(let i=0;i<N;i++)if(free(i)&&comp[i]<0){const q=[i];comp[i]=nc;let n=0;while(q.length){const c=q.pop();n++;nb(c,j=>{if(free(j)&&comp[j]<0){comp[j]=nc;q.push(j)}})}size.push(n);nc++}
 const main=size.indexOf(Math.max(...size)),cell=i=>[(i%gw)*gs+gs/2,((i/gw)|0)*gs+gs/2];
 const bbox=cs=>{let x0=1e9,y0=1e9,x1=0,y1=0;for(const i of cs){const x=i%gw,y=(i/gw)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return[x0*gs,y0*gs,(x1+1)*gs,(y1+1)*gs]};
 const cut=[];for(let c=0;c<nc;c++)if(c!=main&&size[c]>=MIN){const cs=[];for(let i=0;i<N;i++)if(comp[i]==c)cs.push(i);cut.push({cells:cs,n:cs.length,box:bbox(cs)})}
 // distance to the nearest wall (the map's edge is open ground, not a wall)
 const dist=new Int32Array(N).fill(-1);let q=[];for(let i=0;i<N;i++)if(!free(i)){dist[i]=0;q.push(i)}
 while(q.length){const nq=[];for(const c of q)nb(c,j=>{if(dist[j]<0){dist[j]=dist[c]+1;nq.push(j)}});q=nq}
 for(let i=0;i<N;i++)if(dist[i]<0)dist[i]=99;
 // rooms: open ground at least WIDE cells from a wall; then every other open cell joins the nearest room
 const room=new Int32Array(N).fill(-1);let nr=0;
 for(let i=0;i<N;i++)if(comp[i]==main&&dist[i]>=WIDE&&room[i]<0){const s=[i];room[i]=nr;while(s.length){const c=s.pop();nb(c,j=>{if(comp[j]==main&&dist[j]>=WIDE&&room[j]<0){room[j]=nr;s.push(j)}})}nr++}
 const core=room.slice();q=[];for(let i=0;i<N;i++)if(room[i]>=0)q.push(i);
 while(q.length){const nq=[];for(const c of q)nb(c,j=>{if(comp[j]==main&&room[j]<0){room[j]=room[c];nq.push(j)}});q=nq}
 // the room graph: doors are where two rooms touch
 const area=new Int32Array(nr),edgeTouch=new Uint8Array(nr),E=new Map();
 for(let i=0;i<N;i++){const r=room[i];if(r<0)continue;area[r]++;const x=i%gw,y=(i/gw)|0;if(x==0||y==0||x==gw-1||y==gh-1)edgeTouch[r]=1;
  nb(i,j=>{const s=room[j];if(s>=0&&s!=r){const k=r<s?r+'_'+s:s+'_'+r;let e=E.get(k);if(!e){e={a:Math.min(r,s),b:Math.max(r,s),cells:new Set()};E.set(k,e)}e.cells.add(core[i]<0?i:core[j]<0?j:i)}})}
 const adj=Array.from({length:nr},()=>[]);for(const e of E.values()){adj[e.a].push([e.b,e]);adj[e.b].push([e.a,e])}
 // bridges (a door that is the only way between two parts), from the biggest room
 let root=0;for(let r=1;r<nr;r++)if(area[r]>area[root])root=r;
 const tin=new Int32Array(nr).fill(-1),low=new Int32Array(nr),par=new Int32Array(nr).fill(-1),order=[];let T=0;const bridges=[];
 {const st=[[root,null,0]];tin[root]=low[root]=T++;while(st.length){const f=st[st.length-1],[v,pe]=f;if(f[2]<adj[v].length){const [u,e]=adj[v][f[2]++];if(e===pe)continue;if(tin[u]<0){par[u]=v;tin[u]=low[u]=T++;st.push([u,e,0])}else low[v]=Math.min(low[v],tin[u])}
   else{st.pop();order.push(v);if(st.length){const p=st[st.length-1][0];low[p]=Math.min(low[p],low[v]);if(low[v]>tin[p])bridges.push({child:v,door:pe})}}}}
 // each bridge's far side: a dead end unless it reaches the map's edge
 const kids=Array.from({length:nr},()=>[]);for(let r=0;r<nr;r++)if(par[r]>=0)kids[par[r]].push(r);
 const sub=v=>{const out=[],s=[v];while(s.length){const c=s.pop();out.push(c);for(const k of kids[c])s.push(k)}return out};
 const inRoof=i=>{const [x,y]=cell(i);return roofs.some(r=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3])};
 let ends=[];for(const b of bridges){const rs=new Set(sub(b.child));if([...rs].some(r=>edgeTouch[r]))continue;const cs=[];for(let i=0;i<N;i++)if(rs.has(room[i]))cs.push(i);
  if(cs.length<MIN)continue;const ind=cs.filter(inRoof).length/cs.length,dc=[...b.door.cells];let dx=0,dy=0;for(const c of dc){const p=cell(c);dx+=p[0];dy+=p[1]}
  ends.push({rooms:rs,cells:cs,n:cs.length,box:bbox(cs),indoor:ind,door:[Math.round(dx/dc.length),Math.round(dy/dc.length)],doorCells:dc,doorW:dc.length*gs})}
 // only the outermost of nested dead ends
 ends.sort((a,b)=>b.n-a.n);ends=ends.filter((e,i)=>!ends.slice(0,i).some(f=>[...e.rooms].every(r=>f.rooms.has(r))));
 return {ends,cut,free:size[main],dist,comp,main}}
function grab(map,html,file){const code="boot();for(let d=0;d<3;d++)try{bmSet(S.ac,d,SEC[0].m[0])}catch(e){}S.ac.cp=99;"+(file?"BIMF["+(+map)+"]=JSON.parse("+JSON.stringify(fs.readFileSync(file,'utf8'))+");":"")+"setGM('f');mapId="+(+map)+";S.mp="+(+map)+";start();"+
 "const doc=BIMF[mapId]||{};globalThis.__mdG={id:HS.CM,gs,gw,gh:Math.ceil(WH/gs),bl:Array.from(bl),want:mapId,"+
 "roofs:(doc.features||[]).filter(f=>f.kind=='roof').map(f=>[f.x,f.y,f.w,f.h]).concat((doc.areas||[]).filter(a=>a.kind=='roof').map(a=>[a.x,a.y,a.w,a.h]))};";
 const lg=console.log;console.log=()=>{};try{H.runSuite(code,{html:html||path.join(H.ROOT,'index.html')})}finally{console.log=lg}return globalThis.__mdG}
function png(file,G,A){const {gw,gh,bl}=G,S=4,W=gw*S,Hh=gh*S,px=Buffer.alloc(W*Hh*3),col=new Array(gw*gh);
 for(let i=0;i<gw*gh;i++)col[i]=bl[i]?[28,30,36]:A.comp[i]==A.main?[150,154,160]:[150,90,190];
 for(const c of A.cut)for(const i of c.cells)col[i]=[150,60,200];
 for(const e of A.ends){const c=e.indoor>=.5?[230,170,60]:[225,60,50];for(const i of e.cells)col[i]=c;for(const i of e.doorCells)col[i]=[60,120,255]}
 for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const c=col[((y/S)|0)*gw+((x/S)|0)],o=(y*W+x)*3;px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2]}
 const raw=Buffer.alloc((W*3+1)*Hh);for(let y=0;y<Hh;y++){raw[y*(W*3+1)]=0;px.copy(raw,y*(W*3+1)+1,y*W*3,(y+1)*W*3)}
 const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
 const crc=b=>{let c=0xFFFFFFFF;for(const v of b)c=crcT[(c^v)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
 const chunk=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(Hh,4);ih[8]=8;ih[9]=2;
 fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))}
if(require.main===module){const map=process.argv[2];if(!/^\d+$/.test(map||'')){console.log('usage: node tools/map-deadends.js <map number> [--png out.png] [--min 12] [--wide 2]');process.exit(1)}
 const G=grab(map,arg('html'),arg('file')),A=analyse(G,{min:+arg('min')||12,wide:+arg('wide')||2}),out=A.ends.filter(e=>e.indoor<.5),ind=A.ends.filter(e=>e.indoor>=.5);
 console.log(G.id+': '+G.gw+'×'+G.gh+' cells of '+G.gs+' px, '+A.free+' open and reachable');
 console.log('outdoor dead ends: '+out.length+(out.length?' (cells, box x0,y0–x1,y1, the one way in and its width)':''));
 for(const e of out)console.log('  '+String(e.n).padStart(5)+' cells  '+e.box.slice(0,2).join(',')+'–'+e.box.slice(2).join(',')+'  way in at '+e.door.join(',')+' ('+e.doorW+' px)'+(e.indoor>.15?'  ('+Math.round(e.indoor*100)+'% indoors)':''));
 console.log('indoor rooms and wings with one way in: '+ind.length+' (normal for rooms)');
 console.log('ground that cannot be reached: '+A.cut.length+(A.cut.length?': '+A.cut.map(c=>c.n+' cells at '+c.box.slice(0,2).join(',')).join('; '):''));
 if(arg('png')){png(arg('png'),G,A);console.log('picture: '+arg('png'))}}
module.exports={grab,analyse,png};
