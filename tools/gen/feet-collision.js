// tools/gen/feet-collision.js — turn "collision at people's feet" on for a map (docs/map-format.md "feetCollision", world/feet-collision.js)
//   node tools/gen/feet-collision.js src/maps/<file>.json …
// Shapes already on the map were drawn at the base of the piece: they are moved the way the game moves its own boxes (a box's top 11 px
// up, its bottom 20; circles and outlines 15 px up). A map that has the switch already is left alone: its shapes are hand-made since.
// Dec 21, 2026: Warehouse, Hometown Market, Main Street, School.
const fs=require('fs');
for(const f of process.argv.slice(2)){let s=fs.readFileSync(f,'utf8');const j=JSON.parse(s);if(j.feetCollision){console.log(f+': already on');continue}let n=0;
 // the files are edited as text, line by line (one object a line), so nothing else in them changes
 s=s.replace(/"shape":(\{[^{}]*\})/g,(m,t)=>{const h=JSON.parse(t);n++;if(h.type=='rect'){h.y=+(h.y-11).toFixed(1);h.h=+Math.max(4,h.h-9).toFixed(1)}else if(h.type=='circle')h.y=+(h.y-15).toFixed(1);else h.points=h.points.map(p=>[p[0],+(p[1]-15).toFixed(1)]);return'"shape":'+JSON.stringify(h)});
 s=s.replace(/"perspective": ?true,/,m=>m+'\n"feetCollision":true,');if(!/"feetCollision":true/.test(s))throw new Error(f+': no "perspective" line');JSON.parse(s);fs.writeFileSync(f,s);console.log(f+': on, '+n+' shapes moved')}
