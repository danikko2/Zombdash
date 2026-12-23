// The two truck bosses drive for real (Section 3, the owner, Dec 22, 2026: "the roads need to work for the boss that's on that level"): the Ice Cream Man on City Park's roads
// (bosses/truck-drive.js, truck-models.js), the Fire Chief on Downtown's. The roads as they are: every crossing within reach, the hunt from all over the map, nothing touched.
// The Mayor's cruiser keeps its own driver (cruiser-drive.js; tests/suites/mainst.js). The same checks with a picture: node tools/road-audit.js --map 12
const H = require('../../tools/lib/headless'), path = require('path'), html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();const mo_=mapOK;mapOK=()=>true;
const dtm=1/60,spd=(ci,d,f)=>ci==14?(d<400?60+155*(Math.floor(f/200)%2):215):d>440?235:d<160?200:125;
const truck=ci=>{const z={ci,hp:9,mh:9,t:15,sp:0,hd:0,tk:1};tkInit(z);return z};
for(const[name,mid,ci,min,L_,W_]of[['City Park',12,13,1,132,52],['Downtown Zombville',13,14,.9,178,48]]){
 setGM('f');mapId=mid;S.mp=mid;start();const G=HS.RG;ok(G&&G.N.length>8,name+' has a road graph ('+(G&&G.N.length)+' crossings)');if(!G)continue;
 const z=truck(ci),on=tdOn(z),g=tdGrid();ok(z.L==L_&&z.W==W_&&on,name+': the truck ('+z.L+' by '+z.W+') drives');
 ok(tdMain(z,g)>=min,name+': he can get to '+g.nd.length+' of '+G.N.length+' crossings');
 ok(tdFree(g,tdShape(z),z.x,z.y,z.hd),name+': he starts on the road, clear of everything');
 // a lane wide enough for him past everything that stands on the roads he uses
 {const k=TRKD.k;let n=0,bad=[];for(let a=0;a<G.N.length;a++)for(const b of G.A[a]){if(b<a||!g.nd.includes(a)||!g.nd.includes(b))continue;const A=G.N[a],B=G.N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,H=crHalf(G,a,b),nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L;
   for(let s=0;s<=L;s+=16){const x=A[0]+(B[0]-A[0])*s/L,y=A[1]+(B[1]-A[1])*s/L;if(x<60||y<60||x>WW-60||y>WH-60)continue;let run=0,best=0;for(let o=-H;o<=H;o+=4){const q=((y+ny*o)/k|0)*g.dw+((x+nx*o)/k|0);if(g.D[q]>5)run+=4;else run=0;best=Math.max(best,run)}n++;if(best<W_+12)bad.push(Math.round(x)+','+Math.round(y)+':'+best)}}
  ok(n>200&&!bad.length,name+': a lane for him past everything on his roads ('+n+' places) '+bad.slice(0,6).join(' '))}
 // the hunt, from a spread of places all over the map
 {const free=(x,y)=>x>30&&y>30&&x<WW-30&&y<WH-30&&!wlAt(x,y).some(w=>x>w[0]-14&&x<w[0]+w[2]+14&&y>w[1]-14&&y<w[1]+w[3]+14),S_=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++){const cx=(i+.5)*WW/4,cy=(j+.5)*WH/3;let b=null;for(let r=0;r<300&&!b;r+=24)for(let a=0;a<12&&!b;a++){const x=cx+Math.cos(a*.5236)*r,y=cy+Math.sin(a*.5236)*r;if(free(x,y))b=[Math.round(x),Math.round(y)]}if(b)S_.push(b)}
  zs=[];let far=[],hit=0,us=0,bk=0,go=0,spin=0,tn=0,lb=0;for(const p of S_){const q=truck(ci);P.x=p[0];P.y=p[1];tdOn(q);const rd=crRoadPt(G,p[0],p[1]);let gx=null;const F=tdField(g,rd.x,rd.y,q.W/2);const dr=Math.hypot(rd.x-p[0],rd.y-p[1]);let mn=1e9,run=0;
    for(let f=0;f<45*60;f++){last+=dtm;const x0=q.x,y0=q.y,h0=q.hd,d=Math.hypot(q.x-p[0],q.y-p[1]);tdDrive(q,dtm,p[0],p[1],spd(ci,d,f));const ds=Math.hypot(q.x-x0,q.y-y0);go+=ds;if(q.sp<0){bk+=ds;run+=ds;lb=Math.max(lb,run)}else if(q.sp>5)run=0;if(Math.abs(rgAng(q.hd-h0))>ds*tdRow(q).lk/tdRow(q).rmin+.01)spin++;if(tdGap(q,g)<-3.5)hit++;mn=Math.min(mn,Math.hypot(q.x-p[0],q.y-p[1]))}us+=q.td.us;tn+=q.td.tn;if(mn>dr+190)far.push(p+' ('+Math.round(mn)+' px, the road '+Math.round(dr)+')')}
  ok(S_.length>=10&&!far.length,name+': he comes by wherever the player is ('+S_.length+' places) '+far.join('; '));
  ok(!hit&&!us,name+': in '+Math.round(go)+' px of driving he touches nothing ('+hit+') and is never stuck ('+us+')');
  ok(!spin&&bk<go*.25,name+': he turns on his turning circle, never on the spot ('+spin+'), and drives forward ('+Math.round(bk/go*100)+'% backing, at most '+Math.round(lb)+' px at a time, '+tn+' turns round)')}
 // the fight itself, in the campaign's wave 20
 const A=S.ac;A.un=[0,MUN[0],MUN[3],MUN[1],MUN[14]];A.cp=30;S.lm='off';setGM('c');mapId=mid;S.mp=mid;sel=0;start();for(let i=0;i<600&&HS.CM!='builtin-'+({12:'park',13:'downtown'})[mid];i++)tick(1);wave=19;zs=[];toSp=0;mode='shop';nextWave();let b=zs.find(q=>ZT[q.t].sv);
 ok(b&&b.ci==ci&&b.tk,name+': wave 20 brings '+CH[ci].n+' in his truck');if(!b)continue;let ov=0;for(let f=0;f<1500&&b.tk;f++){for(const p of PL){p.mx=Math.max(p.mx,99);p.hp=p.mx}tick(1);if(tdGap(b,tdGrid())<-3.5)ov++}ok(b.td&&b.td.on&&!ov,name+': he drives in the fight as well, touching nothing ('+ov+')');
 // zombies are shoved out of the truck's way
 {const q=mk(0,b.x+2,b.y+2);zs.push(q);tkTouch(b);ok(!tkIn(b,q.x,q.y,-4),name+': a zombie in his way is shoved aside')}
 // the truck he leaves stands there: solid, on the path grid, and gone when the wave starts again
 const n0=WL.length,bl0=bl;if(ci==14){hurt(b,b.hp+1,0,0);tick(2);ok(b.ph==2&&!b.tk&&HS.tkp,name+': phase two: he gets out')}else{b.hp=0;hurt(b,1e9,0,0);svDown(b);ok(HS.tkp&&KN,name+': beaten: his truck stays')}
 {const K=HS.tkp,B=K&&K.bx;ok(B&&B.length&&WL.length>n0&&B.every(w=>WL.includes(w))&&HS.PV.PP.includes(K.pc),name+': the truck left behind is solid and stands in the view ('+(B&&B.length)+' boxes)');
  ok(bl!==bl0&&bl[(K.y/gs|0)*gw+(K.x/gs|0)]==1,name+': and zombies find their way round it');let in_=0;for(let i=0;i<12;i++){const an=i*.5236,p={x:K.x+Math.cos(an)*150,y:K.y+Math.sin(an)*150};for(let f=0;f<60;f++){const e=Math.atan2(K.y-p.y,K.x-p.x);p.x+=Math.cos(e)*3;p.y+=Math.sin(e)*3;push(p,9)}if(tkIn({x:K.x,y:K.y,hd:K.a,L:K.L,W:K.W},p.x,p.y+(HS.FT?12:0),-14))in_++}ok(!in_,name+': nobody walks into it ('+in_+' of 12 ways)');
  const w=ci==14?b:KN;ok(w&&!tkIn({x:K.x,y:K.y,hd:K.a,L:K.L,W:K.W},w.x,w.y,2),name+': he stands beside it, not in it');
  tmUnpark();ok(!HS.tkp&&WL.length==n0&&!HS.PV.PP.includes(K.pc)&&!B.some(q=>WL.includes(q)),name+': it is taken away again when the next truck comes')}
 KN=null;over(1)}
// ---- a map whose roads are blocked for a truck this size keeps the rails ----
{setGM('f');mapId=12;S.mp=12;start();const G=HS.RG;for(let a=0;a<G.N.length;a++)for(const b of G.A[a])if(b>a){const x=(G.N[a][0]+G.N[b][0])/2,y=(G.N[a][1]+G.N[b][1])/2,w=[x-70,y-70,140,140];w.b0=w.slice();WL.push(w)}const z=truck(13);ok(!tdOn(z),'where most roads are blocked he does not drive');const x0=z.x,y0=z.y;for(let f=0;f<120;f++)tdDrive(z,1/60,P.x,P.y,200);ok(Math.hypot(z.x-x0,z.y-y0)>100,'but rides the road graph as before (an older or home-made map still has its boss)')}
// ---- Game Balance ----
balInit();ok(BALM.icT&&BALM.icT.o===TRKD[13]&&BALM.icT.f=='ts'&&BALM.fcT&&BALM.fcT.o===TRKD[14],'Game Balance → Speed has both trucks\\' turning speed');
mapOK=mo_;ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
console.log('TOTAL fails', errs.length);
