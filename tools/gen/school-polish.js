// tools/gen/school-polish.js — the School polish pass (Dec 11 brief): swaps the School's old furniture and fixtures for the 3D pieces in
// src/js/world/school-pieces.js and stands the ones that belong against a wall flat on it, facing out. Safe to run again (it only
// changes props still of the old kinds). Usage: node tools/gen/school-polish.js [--dry]; then node tools/map-normalise.js and
// node tools/check-map.js src/maps/school.json.
// wallSnap (exported) is the reusable part: it turns a prop so its back is to the wall on the given side and moves it up against it.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../../src/maps/school.json');

// the nearest wall face on side dir ('n','e','s','w') of point (x,y), searching up to 60 px (a few px past the point allowed);
// returns the face's coordinate (y for n/s, x for e/w) or null
function wallFace(walls,x,y,dir){let best=null;
 for(const q of walls){if(dir=='n'||dir=='s'){if(x<q.x||x>q.x+q.w)continue;const f=dir=='n'?q.y+q.h:q.y,d=dir=='n'?y-f:f-y;if(d<-8||d>60)continue;if(best==null||Math.abs(d)<Math.abs(best.d))best={f,d}}
  else{if(y<q.y||y>q.y+q.h)continue;const f=dir=='w'?q.x+q.w:q.x,d=dir=='w'?x-f:f-x;if(d<-8||d>60)continue;if(best==null||Math.abs(d)<Math.abs(best.d))best={f,d}}}
 return best&&best.f}
// turn prop p so its back faces the wall on side dir, and move it so the back is gap px off the wall; back: base → back of the piece
// at rot 0 (a piece whose middle stands d north of its base, t ±d: 2d). Returns false when no wall is there.
function wallSnap(walls,p,dir,back,gap=1){const f=wallFace(walls,p.x,p.y,dir);if(f==null)return false;
 const rot={n:0,e:90,s:180,w:270}[dir];if(rot)p.rot=rot;else delete p.rot;
 if(dir=='n')p.y=f+back+gap;else if(dir=='s')p.y=f-back-gap;else if(dir=='w')p.x=f+back+gap;else p.x=f-back-gap;return true}

function polish(d){const W=d.walls,P=d.props,by=id=>P.find(p=>p.id==id),log=[];
 const swap=(id,kind,fn)=>{const p=by(id);if(!p)return;const old=p.kind;p.kind=kind;if(fn)fn(p);log.push(id+' '+old+' → '+kind+' @'+p.x+','+p.y+(p.rot?' rot '+p.rot:''))};
 const snap=(dir,back)=>p=>{if(!wallSnap(W,p,dir,back))log.push('  no wall '+dir+' of '+p.id)};
 const inside=p=>p.x>390&&p.x<1850&&p.y>350&&p.y<1310;
 // vending machines: backs to the wall, buttons out
 swap('p1085','vend3',snap('w',22));swap('p1086','vend3',snap('w',22));swap('p1125','vend3',snap('e',22));
 // filing cabinets (both old kinds): drawers out
 for(const id of['p1093','p1094','p1102','p1103'])swap(id,'fcab3',snap('s',26));swap('p1120','fcab3',snap('w',26));for(const id of['p1114','p1121'])swap(id,'fcab3',snap('e',26));
 // the microwave on its cart, against the lounge wall beside the vending machine
 swap('p1127','micro3',snap('e',18));
 // teachers' desks: the panel to the class; the SE room's class faces its board on the south wall
 for(const id of['p1002','p1020','p1038','p1118'])swap(id,'tdesk3');swap('p444','tdesk3',p=>{p.rot=180;p.y=1244});
 // tables in the lobby and the lounge
 for(const p of P)if(p.kind=='rtable')swap(p.id,'ltable3');
 // benches: the plaza's face the fountain; the front's face the street
 swap('p548','bench3');swap('p549','bench3',p=>{p.rot=270});swap('p550','bench3',p=>{p.rot=90});swap('p521','bench3');swap('p522','bench3');
 // trash cans: wastebaskets inside, slatted cans outside
 for(const p of P)if(p.kind=='can')swap(p.id,inside(p)?'can3i':'can3');
 // exit signs: flat on the wall over the doorway (north and side doors: the model finds the wall); the south doors' hang inside, two-faced
 for(const p of P)if(p.kind=='exitsign')swap(p.id,'exit3',q=>{if(q.rot==90&&q.x<1000)q.rot=270});
 // clocks and the wall floodlights: the model finds the wall behind
 for(const p of P)if(p.kind=='sclock')swap(p.id,'clock3');
 for(const p of P)if(p.kind=='walllight')swap(p.id,'wlamp3');
 return log}

if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=polish(d);console.log(log.join('\n')||'nothing to change');
 if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1)+'\n')}
module.exports={wallFace,wallSnap,polish};
