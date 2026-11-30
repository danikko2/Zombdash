//# world/garage-button.js — a garage door button: the garage doors near it start open, and a player walking up to it shuts or opens them
// The owner asked for Dave's garage to stand open and for a button inside by the door that opens and shuts it (Nov 2026).
// The Garage door button prop ('gdbtn', maps/props/home-props.js) works the garage doors (walls of style Garage door) within GBR
// px of it, except a boss's hideout's (world/hideout.js). From the start of a run they stand open (rolled up: no blocker in WL, the
// floor showing under them). A player who comes within GBT px of the button presses it: the doors roll down (or up) in GBC.t s, and
// halfway they become solid again (or stop being). It presses once per visit: walk away and come back to press it again.
// build() makes HS afresh, so every run starts with them open. The map file is never changed. On a 2.5D map perspective.js
// draws the doors from gbUp(); a flat map gets the open floor and the rolled-up door drawn over the shut door (gbDrawS).
const GBR=260,GBT=24,GBC={t:1.1};
// from cmFeatHS (after WL = cmColl(d) and the hideout): HS.GB = the buttons, each with its doors and their WL entries
function gbMake(d){const B=d.obj.filter(o=>o.k=='gdbtn');if(!B.length)return;const same=(e,w)=>e[0]===w.x&&e[1]===w.y&&e[2]===w.w&&e[3]===w.h;
 const L=[];for(const b of B){const G=[];for(const w of d.walls||[]){if(w.s!='garage'||!(w.w>0&&w.h>0)||Math.hypot(w.x+w.w/2-b.x,w.y+w.h/2-b.y)>GBR||typeof hdGd=='function'&&hdGd(w))continue;
  const e=WL.find(q=>same(q,w)),hz=w.w>=w.h,fl=(d.areas||[]).find(a=>a.a=='floor'&&a.x<w.x+w.w&&a.x+a.w>w.x&&a.y<w.y+w.h+20&&a.y+a.h>w.y-20);
  G.push({x:w.x,y:w.y,w:w.w,h:w.h,c:w.c,e,hz,fc:fl&&fl.c||'#8d8d8d'})}
  if(!G.length)continue;for(const g of G){const i=WL.indexOf(g.e);if(i>=0)WL.splice(i,1)}L.push({x:b.x,y:b.y,G,open:1,k:1,arm:1,cd:0})}
 if(L.length){HS.GB=L;grid()}}
// how far up a garage door is (0 shut … 1 up), if a button works it
function gbUp(w){const L=HS&&HS.GB;if(!L)return 0;for(const b of L)for(const g of b.G)if(g.x===w.x&&g.y===w.y&&g.w===w.w&&g.h===w.h)return b.k;return 0}
// press: the doors start rolling the other way
function gbPress(b){b.open=b.open?0:1;b.cd=.4;sfx('click',b.x,b.y);sfx('gdoor',b.x,b.y,.7)}
// every frame (svTick): a player at the button presses it once (until they step away); the doors roll; halfway they turn solid or not
function gbTick(dt){const L=HS&&HS.GB;if(!L)return;for(const b of L){b.cd=Math.max(0,b.cd-dt);const ps=PL.filter(p=>!p.dead),n=Math.min(...ps.map(p=>Math.hypot(p.x-b.x,p.y-b.y)),1e9);
 if(n<GBT&&b.arm&&b.cd<=0){b.arm=0;gbPress(b)}else if(n>GBT+20)b.arm=1;
 const k0=b.k;b.k=b.open?Math.min(1,b.k+dt/GBC.t):Math.max(0,b.k-dt/GBC.t);if(b.k===k0)continue;
 if(k0<.5&&b.k>=.5){const R=new Set(b.G.map(g=>g.e));WL=WL.filter(e=>!R.has(e));grid()}
 else if(k0>=.5&&b.k<.5){for(const g of b.G)if(g.e&&!WL.includes(g.e))WL.push(g.e);grid()}}}
// a flat map: the open floor and the rolled-up door over the shut one the map was painted with; the button's light either way
// (green: the doors are up)
function gbDrawS(){const L=HS&&HS.GB;if(!L)return;for(const b of L){if(!HS.PV)for(const g of b.G){if(b.k<=0)continue;X.globalAlpha=Math.min(1,b.k*1.5);X.fillStyle=g.fc;X.fillRect(g.x,g.y,g.w,g.h);if(CMWI.rollup)CMWI.rollup.f(X,g.x,g.y,g.w,g.h,g.c||'#e8e4d8');X.globalAlpha=1}
 X.fillStyle=b.open?'#5fe06a':'#ff4a3a';X.fillRect(b.x-1,b.y-12,3,2)}}
