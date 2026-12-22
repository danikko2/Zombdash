// tools/gen/warehouse-enclosure.js — the Warehouse's sorting room (Dec 12, the owner's robot encounter brief): encloses the conveyor
// corner (north-west of the main floor) in industrial safety glass, the warehouse's own north and west walls on two sides.
//  - glass: the south wall (y 852, from the west wall to x 842) in pieces: a panel the robot breaks at wave 20 (wsgbrk, bosses/
//    encounters.js ENC), the locked access door (wsgdoor) near its east end; the east wall (x 836) up to the north wall, west of the
//    north dock door;
//  - inside: the three belts in two rows (in: the north-west one, fed through a slot in the west wall; out: the north-east one and
//    the south one, each ending in a scanner tunnel), the control cabinets on the north wall closed up to make room for the sorting
//    monitor, two light bars and two warning beacons, the cabinets on the west wall moved down past the infeed, the barrels in the
//    north-east corner, a sorting terminal by the door;
//  - outside: the forklift and a pallet moved a little clear of the glass, the yellow lane lines taken off the room's floor and one
//    run along its front. Nothing else on the map changes.
// (Its coordinates are from before the map was widened 448 px on the west: tools/gen/warehouse-dock-yard.js, later the same day.)
// Run once (it refuses a map already done): node tools/gen/warehouse-enclosure.js [--dry]; then node tools/map-normalise.js and
// node tools/check-map.js src/maps/warehouse.json.
const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'../../src/maps/warehouse.json');
function enclose(d){if(d.walls.some(w=>w.style=='sglass'))return['already done'];const log=[];
 const P=id=>{const p=d.props.find(q=>q.id==id);if(!p)throw new Error('no prop '+id);return p},mv=(id,x,y,o)=>Object.assign(P(id),{x,y},o||{});
 const prop=(id,kind,x,y,o)=>{d.props.push(Object.assign({id,kind,x,y},o||{}))};
 // the glass (6 px thick, like the warehouse's walls)
 for(const[id,x,y,w,h,style]of[['wsg1',463,852,57,6,'sglass'],['wsgbrk',520,852,48,6,'sglass'],['wsg2',568,852,206,6,'sglass'],['wsgdoor',774,852,44,6,'sgdoor'],['wsg3',818,852,24,6,'sglass'],['wsg4',836,683,6,169,'sglass']])
  d.walls.push({id,x,y,w,h,style});
 log.push('glass: south wall 463–842 at y 852 (breakable panel 520–568, door 774–818), east wall at x 836 up to the north wall');
 // the belts: in (north-west), out (north-east), out (south); the cabinets; the barrels; the forklift and the pallet outside
 mv('p334',543,758);mv('p335',750,758);mv('p336',650,828);
 mv('p354',505,696);mv('p355',560,696);mv('p356',615,696);mv('p357',760,696);mv('p350',476,806);mv('p351',476,838);
 mv('p346',812,720);mv('p347',790,712);mv('p343',872,840);mv('p342',790,985);
 // the fixtures
 prop('psr1','cvslot3',469,752,{rot:270});prop('psr2','cvtun3',810,762);prop('psr3','cvtun3',710,832);prop('psr4','sortmon3',700,689);
 prop('psr5','sglamp3',560,687);prop('psr6','sglamp3',735,687);prop('psr7','sgbeac3',650,686);prop('psr8','sgbeac3',812,686);prop('psr9','sterm3',772,826,{rot:180});
 log.push('inside: belts at (543,758) (750,758) (650,828); infeed slot, two scanner tunnels, monitor, two light bars, two beacons, terminal; cabinets and barrels rearranged');
 // the yellow lane lines: none across the room's floor; one along its front
 d.paths=d.paths.filter(l=>l.id!='l241'&&l.id!='l242');const l244=d.paths.find(l=>l.id=='l244');if(l244)l244.points=[[475.5,871.5],[475.5,1088]];
 d.paths.push({id:'lsr1',kind:'line',points:[[474,871.5],[946,871.5]],width:3,color:'#d8b92e',options:{st:'solid'}});
 log.push('outside: forklift to (790,985), pallet to (872,840); lane lines off the room, one along its front at y 871.5');
 return log}
module.exports={enclose};
if(require.main===module){const d=JSON.parse(fs.readFileSync(FILE,'utf8')),log=enclose(d);console.log(log.join('\n'));if(!process.argv.includes('--dry'))fs.writeFileSync(FILE,JSON.stringify(d,null,1))}
