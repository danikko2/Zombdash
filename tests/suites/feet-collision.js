// Collision at people's feet (world/feet-collision.js, the map switch "feetCollision"): where the boxes go, who hides whom, and that
// the four maps that use it can still be walked. What it looks like is checked in a browser: tools/feet-audit.js, tools/walk-map.js
const H = require('../../tools/lib/headless'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();
// ----- the map file -----
{const doc=i=>cmRead(JSON.stringify(BIMF[i])).doc;
ok([1,3,14,15].every(i=>doc(i).ft===1),'on for the Warehouse, the School, the Market and Main Street');
ok(!doc(0).ft,'off for Dave\\'s House (its boxes are hand-made)');
ok([2,8,9,10,16,11,12,13,17,18].every(i=>doc(i).ft===1),'on for the maps of Sections 2 and 3');
ok([4,6,7,19,20].every(i=>doc(i).ft===1),'on for the maps of Section 4');
const d=doc(14),t=cmWrite(d);ok(JSON.parse(typeof t=='string'?t:JSON.stringify(t)).feetCollision===true,'written back to the file');
const j=JSON.parse(JSON.stringify(BIMF[14]));j.feetCollision='yes';const r=cmRead(JSON.stringify(j));ok(r.doc&&!r.doc.ft&&r.warnings.some(w=>/feetCollision/.test(w)),'a wrong value is off, with a warning')}
// ----- the boxes -----
const mk_=(o)=>{const d=cmNew({w:40,h:40});d.ft=1;Object.assign(d,o);return d},near_=(a,b)=>Math.abs(a-b)<.01;
{const d=mk_({obj:[{id:'a',k:'gshelf',x:300,y:300}]}),b=cmColl(d)[0],d2=mk_({ft:0,obj:[{id:'a',k:'gshelf',x:300,y:300}]}),b2=cmColl(d2)[0];
const T=CMFTB.gshelf.b;ok(near_(b[1],300+T[1]-11)&&near_(b[1]+b[3],300+T[3]-20)&&near_(b[0],300+T[0])&&near_(b[2],T[2]-T[0]),'a shelf: top 11 px up, bottom 20, sides as drawn');
ok(near_(b2[1],284)&&near_(b2[1]+b2[3],300),'without the switch: its usual base');
WL=[b];WW=WH=1280;const p={x:300,y:200};for(let i=0;i<200;i++){p.y++;push(p,9)}const F=p.y+18;ok(F<=300+T[1]&&F>300+T[1]-6,'from behind, the feet stop at its back edge ('+F+')');
const q={x:300,y:400};for(let i=0;i<200;i++){q.y--;push(q,9)}ok(q.y+12>=300+T[3]-1&&q.y+18<300+T[3]+10,'from in front, right at its front edge ('+(q.y+18)+')')}
{const o={id:'a',k:'gshelf',x:300,y:300,sh:{t:'r',x:-20,y:-30,w:40,h:10}},b=cmColl(mk_({obj:[o]}))[0];ok(near_(b[0],280)&&near_(b[1],270)&&near_(b[2],40)&&near_(b[3],10),'a hand-made box stays exactly where it was drawn')}
{const L=cmColl(mk_({obj:[{id:'a',k:'chair',x:300,y:300}]}));ok(L.length==1&&L[0][4]==2,'a chair is solid there, and shots fly over it');ok(!cmColl(mk_({ft:0,obj:[{id:'a',k:'chair',x:300,y:300}]})).length,'not elsewhere')}
{const w=(x,y,w_,h_)=>({id:'w'+x+y,s:'wall',x,y,w:w_,h:h_});
const b=cmColl(mk_({walls:[w(200,200,200,6)]}))[0];ok(near_(b[1],189)&&near_(b[1]+b[3],199),'a wall: north side 11 px up, south side 7');
ok(cmSameBox(b,{x:200,y:200,w:200,h:6}),'a moved wall is still found by its own size (garage buttons, hideouts, the robot\\'s glass)');
const V=cmColl(mk_({walls:[w(200,100,6,100),w(200,248,6,100)]})),a=V.find(q=>q.b0[1]==100),c=V.find(q=>q.b0[1]==248);ok(c[1]-(a[1]+a[3])>=48,'a doorway in a north-south wall is no narrower than it was ('+(c[1]-a[1]-a[3])+' of 48)');
const S=cmColl(mk_({walls:[w(100,320,400,6)],obj:[{id:'a',k:'gshelf',x:300,y:312}]}));const s=S.find(q=>q.b0[1]<310);ok(s[1]+s[3]>=309-.01,'no slit opens between a shelf and the wall it stands by')}
// ----- who hides whom -----
{const f=(x,F,cx)=>ftFront(100,100,200,130,x,F,cx);ok(f(150,95,150)&&!f(150,140,150),'behind it: hidden; in front of it: not');ok(f(215,115,50)&&!f(215,115,400),'beside it: only when the camera is on its other side');
const P_=[[100,100],[200,100],[200,130],[100,130]];ok([[150,95,150],[150,140,150],[215,115,50],[215,115,400],[90,90,300]].every(q=>ftFrontP(P_,...q)===ftFront(100,100,200,130,...q)),'the turned-box rule agrees with the straight one')}
// ----- the camera keeps still under a walking player on every screen size -----
{const W0=W,H0=H,A=WW,B=WH;WW=WH=4000;let bad=0;for(const[w,h]of[[393,659],[390,844],[844,389],[667,375],[1280,800]]){W=w;H=h;const S_=new Set();for(let i=0;i<60;i++){const q={x:2000+i*1.37,y:2000+i*.83};camSet(q);S_.add((Math.round(q.x)-cam.x)+','+(Math.round(q.y)-cam.y))}if(S_.size!=1)bad++}ok(!bad,'the player stays on the same pixel of the screen while walking, odd sizes too');W=W0;H=H0;WW=A;WH=B}
// ----- the maps can be walked -----
setGM('f');const mo_=mapOK;mapOK=()=>true;
for(const[i,pts]of[[1,[[560,400],[1300,900],[1060,1500]]],[3,[[1500,1150],[1086,730],[1696,590],[2480,1100]]],[14,[[1000,1480],[430,1600],[700,700],[1200,2500]]],[15,[[600,1590],[1900,1200],[3080,2440],[1660,1500],[2620,900],[420,760]]]]){
 mapId=i;S.mp=i;start();ok(HS.FT===1,MP[i].n+': the switch is on in play');bfs(fd,P.x,P.y);const no=pts.filter(q=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(fd[(Math.floor(q[1]/gs)+a)*gw+Math.floor(q[0]/gs)+b]>=0)return false;return true});ok(!no.length,MP[i].n+': zombies can walk to every part of it that was tried '+no.join(' '))}
mapOK=mo_;
ok(BN.length>=1&&HS.BNP&&BN.every(b=>WL.some(w=>w.b0&&Math.abs(w.b0[0]+w.b0[2]/2-b.x)<1&&Math.abs(w.b0[1]+w.b0[3]-b.y)<1)),'the crafting benches are pieces of the map, and solid');
// deep in a gap the grid counts as wall, the walk leads to where the player went in
{const k=bl.findIndex((v,n)=>!v&&n>gw*4&&n%gw>4&&n%gw<gw-4),x=(k%gw)*gs+8,y=Math.floor(k/gw)*gs+8,p={x,y};pfAt(p);const q=[];for(let n=0;n<bl.length;n++)if(bl[n]&&n>gw&&n<bl.length-gw&&bl[n-1]&&bl[n+1]&&bl[n-gw]&&bl[n+gw]&&Math.hypot((n%gw)*gs+8-x,Math.floor(n/gw)*gs+8-y)<240){q.push(n);break}
if(q.length){p.x=(q[0]%gw)*gs+8;p.y=Math.floor(q[0]/gw)*gs+8;const a=pfAt(p);ok(a.x==x&&a.y==y,'the way to a player deep in a narrow gap starts where they went in')}else ok(true,'(no closed square near)')}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
