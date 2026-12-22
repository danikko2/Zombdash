#!/usr/bin/env node
// Where can a truck boss drive on a map? Runs the real game (no browser) with the real driver (bosses/truck-drive.js) on the map's road graph.
//   node tools/road-audit.js --map 12 [--ci 13] [--secs 40] [--png out.png] [--html other.html]
//     --ci     whose truck: 13 the Ice Cream Man (132 × 52), 14 the Fire Chief's engine (178 × 48); left out: 14 on map 13, else 13
//     --secs   how long he hunts a player at each place (default 40)
//     --at x,y x,y …   the player stands at these places instead of the ones it picks (each crossing's surroundings and a spread over the map)
// It prints:
//   crossings   the crossings of the road graph this truck can and cannot get to
//   narrow      where the free lane past what stands on a road is narrower than the truck needs (its width + 16), with what stands there
//   hunt        for each place: how near he comes, after how many seconds, how often he passes in that time; anything he touched (must be none), how often he had to be
//               set free (must be none), his three-point turns
// The picture: roads grey, what stands on them red, the truck's own way in blue, the player's places yellow (green: he came near), crossings he can't reach pink.
const H = require('./lib/headless'), PNG = require('./lib/png'), path = require('path');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }, MAP = +arg('map', 12), CI = +arg('ci', MAP == 13 ? 14 : 13), SECS = +arg('secs', 40), OUT = arg('png', '');
const at = (() => { const i = process.argv.indexOf('--at'); if (i < 0) return []; const L = []; for (let j = i + 1; j < process.argv.length && /^-?[\d.]+,-?[\d.]+$/.test(process.argv[j]); j++) L.push(process.argv[j].split(',').map(Number)); return L })();
const html = path.resolve(arg('html', path.join(H.ROOT, 'index.html'))); let RES = null; global.ROADRES = r => { RES = r };
const lg = console.log; console.log = (...a) => { if (!/^TOTAL/.test(String(a[0]))) lg(...a) };
H.runSuite(`
boot();const mo_=mapOK;mapOK=()=>true;setGM('f');mapId=${MAP};S.mp=${MAP};start();mapOK=mo_;
const G=HS.RG,out={ww:WW,wh:WH,name:HS.CM};
if(!G){ROADRES(Object.assign(out,{err:'this map has no road graph'}))}else{
 const mk_=()=>{const z={ci:${CI},hp:1,mh:1,t:15,sp:0,hd:0};tkInit(z);return z},z=mk_(),T=tdRow(z);out.L=z.L;out.W=z.W;out.on=tdOn(z);const g=tdGrid(),k=TRKD.k;tdMain(z,g);out.k=k;out.dw=g.dw;out.dh=g.dh;out.D=g.D;out.E=g.E;
 // which crossings: from where the truck starts
 out.N=G.N.map((q,i)=>[q[0],q[1],g.nd.includes(i)?1:0]);out.A=G.A;
 // narrow places: along each road the widest free run across it
 const nm=[];for(let a=0;a<G.N.length;a++)for(const b of G.A[a]){if(b<a)continue;const A=G.N[a],B=G.N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,H=crHalf(G,a,b),nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;let cur=null;
  for(let s=0;s<=L;s+=16){const x=A[0]+(B[0]-A[0])*s/L,y=A[1]+(B[1]-A[1])*s/L;if(x<60||y<60||x>WW-60||y>WH-60)continue;let run=0,best=0;for(let o=-H;o<=H;o+=4){const px=x+nx*o,py=y+ny*o,q=(py/k|0)*g.dw+(px/k|0);if(g.D[q]>5)run+=4;else run=0;best=Math.max(best,run)}
   if(best<z.W+16){if(cur&&s-cur.s1<=32){cur.s1=s;if(best<cur.w){cur.w=best;cur.x=x;cur.y=y}}else nm.push(cur={a,b,s0:s,s1:s,w:best,x,y})}}}
 const near=(x,y)=>{let r='?',bd=1e9;for(const o of (HS.doc||{obj:[]}).obj||[]){}for(const w_ of WL){const w=cmBox0(w_),d=Math.hypot(Math.max(w[0]-x,0,x-w[0]-w[2]),Math.max(w[1]-y,0,y-w[1]-w[3]));if(d<bd){bd=d;r='box '+w.slice(0,4).map(Math.round).join(',')}}return r};
 out.narrow=nm.map(n=>({x:Math.round(n.x),y:Math.round(n.y),w:Math.round(n.w),len:Math.round(n.s1-n.s0),by:near(n.x,n.y)}));
 // the places the player stands at
 const AT=${JSON.stringify(at)},free=(x,y)=>x>30&&y>30&&x<WW-30&&y<WH-30&&!wlAt(x,y).some(w=>x>w[0]-14&&x<w[0]+w[2]+14&&y>w[1]-14&&y<w[1]+w[3]+14);let S_=AT.slice();
 if(!S_.length){const nx=Math.max(3,Math.round(WW/800)),ny=Math.max(3,Math.round(WH/800));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const cx=(i+.5)*WW/nx,cy=(j+.5)*WH/ny;let b=null;for(let r=0;r<300&&!b;r+=24)for(let a=0;a<12&&!b;a++){const x=cx+Math.cos(a*.5236)*r,y=cy+Math.sin(a*.5236)*r;if(free(x,y))b=[Math.round(x),Math.round(y)]}if(b)S_.push(b)}}
 out.at=[];out.path=[];const dt=1/60;zs=[];
 if(out.on)for(const p of S_){const q=mk_();P.x=p[0];P.y=p[1];tdOn(q);let mn=1e9,t1=-1,ps=0,inn=0,ov=0,far=0,wid=0,bk=0;const rd=crRoadPt(G,p[0],p[1]),dr=Math.hypot(rd.x-p[0],rd.y-p[1]);const PT=[];
  for(let f=0;f<${SECS}*60;f++){last+=dt;const d=Math.hypot(q.x-p[0],q.y-p[1]);tdDrive(q,dt,p[0],p[1],${CI}==14?(d<400?60+155*(Math.floor(f/200)%2):215):d>440?235:d<160?200:125);const e=Math.hypot(q.x-p[0],q.y-p[1]);if(e<mn){mn=e}if(e<dr+130){if(!inn){inn=1;ps++;if(t1<0)t1=f/60}}else if(e>dr+260)inn=0;const gp=tdGap(q,g);if(gp<-3.5)ov++;wid=Math.max(wid,-gp);far+=Math.abs(q.sp)*dt;if(q.sp<0)bk-=q.sp*dt;if(f%9==0)PT.push([Math.round(q.x),Math.round(q.y),+q.hd.toFixed(2),q.sp<0?1:0])}
  out.at.push({p,dr:Math.round(dr),mn:Math.round(mn),t1:+t1.toFixed(1),ps,ov,us:q.td.us,tn:q.td.tn,far:Math.round(far),bk:Math.round(bk/far*100)});out.path.push(PT)}
 ROADRES(out)}
`, { html, width: 1280 });
console.log = lg; const r = RES; if (!r) { console.log('the game did not run'); process.exit(1) } if (r.err) { console.log(r.name + ': ' + r.err); process.exit(1) }
console.log(`${r.name}, a truck of ${r.L} × ${r.W} px: ${r.on ? 'drives' : 'STAYS ON RAILS (too few roads it can use)'}; ${r.N.filter(n => n[2]).length} of ${r.N.length} crossings within reach`);
for (const n of r.N) if (!n[2]) console.log(`  crossing out of reach: ${n[0]},${n[1]}`);
console.log(`narrow places: ${r.narrow.length || 'none'}`); for (const n of r.narrow) console.log(`  ${n.x},${n.y}: ${n.w} px free across the road, ${n.len + 16} px long (${n.by})`);
let bad = 0; for (const a of r.at) { const no = a.ov || a.us || !a.ps; if (no) bad++; console.log(`  hunt ${a.p.join(',')} (${a.dr} px off the road): ${a.ps ? 'near after ' + a.t1 + ' s, ' + a.ps + ' times' : 'NEVER NEAR'}, closest ${a.mn} px; drove ${a.far} px (${a.bk}% backing), ${a.tn} turns round${a.ov ? ', TOUCHED something in ' + a.ov + ' frames' : ''}${a.us ? ', SET FREE ' + a.us + ' times' : ''}`) }
console.log(r.on ? (bad ? bad + ' of ' + r.at.length + ' places not right' : 'all ' + r.at.length + ' places right') : 'no hunt run');
if (OUT) { const s = 4, w = Math.ceil(r.ww / s), h = Math.ceil(r.wh / s), im = PNG.blank(w, h), px = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const q = (y * w + x) * 4; im.d[q] = c[0]; im.d[q + 1] = c[1]; im.d[q + 2] = c[2]; im.d[q + 3] = 255 };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.min(r.dh - 1, (y * s / r.k) | 0) * r.dw + Math.min(r.dw - 1, (x * s / r.k) | 0), rd = r.E[q] >= 0, d = r.D[q]; px(x, y, d < 5 ? rd ? [230, 60, 50] : [96, 84, 84] : rd ? d < r.W / 2 ? [150, 110, 100] : [112, 116, 124] : [40, 48, 42]) }
  r.path.forEach(P => P.forEach(([x, y, a, b], i) => { const c = b ? [255, 170, 60] : [90, 160, 255]; px(x / s, y / s, c); if (i % 6 == 0) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let t = 0; t <= 1; t += .05) { const U = u * r.L / 2, V = v * r.W / 2, U2 = v * u < 0 ? U : U, xx = x + Math.cos(a) * U * (1 - 2 * t * (u * v > 0 ? 1 : 0)) - Math.sin(a) * V * (1 - 2 * t * (u * v > 0 ? 0 : 1)), yy = y + Math.sin(a) * U * (1 - 2 * t * (u * v > 0 ? 1 : 0)) + Math.cos(a) * V * (1 - 2 * t * (u * v > 0 ? 0 : 1)); px(xx / s, yy / s, c) } }));
  for (const n of r.N) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) px(n[0] / s + a, n[1] / s + b, n[2] ? [200, 220, 200] : [255, 60, 200]);
  for (const a of r.at) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) px(a.p[0] / s + i, a.p[1] / s + j, a.ps && !a.ov && !a.us ? [80, 230, 100] : [255, 220, 60]); PNG.write(OUT, im); console.log('picture: ' + OUT) }
process.exit(bad || !r.on ? 1 : 0);
