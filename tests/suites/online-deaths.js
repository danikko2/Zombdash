// Online-ready deaths (chars/zombie-deaths.js, ZDNET): a kill or a hit becomes a small packet; replaying the packet on
// another screen (here: the same game after clearing everything, the look not dealt) gives the same body, the same fall
// frame by frame, and the same blood drops. No online play exists yet: this pins the groundwork.
const path = require('path');
const H = require('../../tools/lib/headless');
const html = process.argv[2] || path.join(H.ROOT, 'index.html');
const errs = H.runSuite(`
boot();S.dev=1;setGM('f');mapId=0;sel=0;start();BRK=null;zs=[];toSp=1e9;
{
 const now=()=>performance.now();
 const sent=[];ZDNET.on=1;ZDNET.send=(k,p)=>sent.push([k,JSON.parse(JSON.stringify(p))]);
 const mkZ=(t,x,y)=>{const z=mk(t,x,y);zs.push(z);for(let i=0;i<40&&!ZLC.has(z.lk);i++)zlGet(z.lk,now()+i*20);return z};
 const snapBody=c=>{const o=[];for(const t of [0,.05,.12,.25,.5,1,2]){const q=zdPose(c,t);o.push([q.x,q.y,q.A,q.p].map(v=>Math.round(v*1000)/1000).join(','));zdCompose(c,q);let h=0;const d=ZLDS.buf.d;for(let i=0;i<d.length;i+=7)h=(h*31+d[i])>>>0;o.push(h)}return [c.way,Math.round(c.kb*1e3),Math.round(c.airH*1e3),Math.round(c.dur*1e4),JSON.stringify(c.F)].concat(o).join('|')};
 const snapDrops=()=>JSON.stringify(ZLBLOOD.D.map(d=>[d.x,d.y,d.h,d.vx,d.vy,d.vh,d.c,d.sz,d.w2]));
 const clear=()=>{for(const c of ZLDEAD.L)if(c.I)zdFree(c);ZLDEAD.L=[];ZLBLOOD.D=[];ZLBLOOD.S=[]};
 for(const [t,gun,dist] of [[0,'pistol',60],[1,'shotgun',30],[2,'rifle',120],[4,'shotgun',200],[5,'pistol',40]]){
  clear();sent.length=0;
  const z=mkZ(t,P.x+dist,P.y+10);if(!ZLC.has(z.lk)){ok(0,'type '+t+' look baked');continue}
  z._mvx=t==1?2.5:0;z._mvy=0;const gi=Object.keys(ZLWPN).find(i=>ZLWPN[i]==gun),b={g:gi==null?0:+gi,sx:P.x,sy:P.y,zh:z};
  bs.push(b);hurt(z,1e9,-1,0);bs.splice(bs.indexOf(b),1);
  const pk=sent.find(s=>s[0]=='d');ok(!!pk,'type '+t+': the kill sends a death packet');if(!pk)continue;
  const c1=ZLDEAD.L[0],s1=snapBody(c1),d1=snapDrops(),len=JSON.stringify(pk[1]).length;
  ok(len<400,'type '+t+': the packet is small ('+len+' bytes)');
  // the other screen: nothing on the ground, and this look never dealt there
  clear();const k=z._zde.lk;delete ZLLOOK[k];
  const c2=zdNetIn('d',pk[1]);ok(!!c2&&ZLLOOK[c2.lk]&&c2.lk==k,'type '+t+': a screen that never dealt the look rebuilds it from the packet');
  ok(c2&&snapBody(c2)==s1,'type '+t+': the same fall, frame by frame ('+c1.way+')');
  ok(snapDrops()==d1&&d1.length>2,'type '+t+': the same blood drops ('+JSON.parse(d1).length+')');
  if(t==0){clear();const c3=zdNetIn('d',Object.assign({},pk[1],{seed:(pk[1].seed+1)>>>0}));ok(c3&&(snapBody(c3)!=s1||snapDrops()!=d1),'(check) another seed gives a different fall or blood, so the comparison means something')}
  zs.splice(zs.indexOf(z),1);
 }
 // a hit (not a kill): the same blood and the same reaction
 clear();sent.length=0;const z=mkZ(0,P.x+50,P.y);z.hp=1e6;hurt(z,1,-80,0);
 const hp=sent.find(s=>s[0]=='h');ok(!!hp,'a hit sends a hit packet');
 if(hp){const d1=snapDrops(),r1=JSON.stringify(z._hr&&z._hr.slice(1));clear();const z2=mkZ(0,P.x+50,P.y);z2.hp=1e6;zdNetIn('h',hp[1],z2);
  ok(snapDrops()==d1,'the same hit blood on the other screen');ok(JSON.stringify(z2._hr&&z2._hr.slice(1))==r1,'and the same flinch ('+r1+')');zs.splice(zs.indexOf(z2),1)}
 zs.splice(zs.indexOf(z),1);
 // robustness
 let er=null;try{for(const bad of [null,1,'x',{},{v:1},{v:1,L:[99,'nope']},{v:1,prof:'pistol',L:[0,'m_a'],x:'NaN'},{v:2},{v:1,L:'x'}]){zdNetIn('d',bad);zdNetIn('h',bad,null)}}catch(e){er=e}
 ok(!er,'broken or unknown packets are ignored, never a crash ('+(er&&er.message)+')');
 ok(zdUnpack({v:1,prof:'pistol',t:0,L:['0','zz_unknown']})===null,'an outfit this game does not have: no body (the netcode can fall back)');
 ZDNET.send=null;ZDNET.out=[];for(let i=0;i<ZDNET.max+20;i++)zdNetOut('h',{i});ok(ZDNET.out.length==ZDNET.max,'without a sender packets wait in a capped queue');
 ZDNET.on=0;ZDNET.out=[];sent.length=0;clear();const z3=mkZ(0,P.x+60,P.y);hurt(z3,1e9,-1,0);ok(!ZDNET.out.length&&!sent.length&&ZLDEAD.L.length==1,'offline (the default) nothing is sent; deaths play as before');
 clear();
}
ok(!ERRS.length,'no game errors: '+ERRS.join(' | '));
`, { html });
process.exit(errs.length ? 1 : 0);
