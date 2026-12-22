// tools/gen/open-dead-ends.js — the four openings the owner asked for (Dec 21, 2026): a second way out of the police parking lot, the
// lumber yard and the ice cream patio on Main Street, and between the Warehouse's gate lane and the guard booth's corner.
// Edits the map files as text, so nothing else in them changes. Running it again does nothing.   node tools/gen/open-dead-ends.js
const fs=require('fs'),path=require('path'),M=f=>path.join(__dirname,'../../src/maps',f);
function edit(f,list){let s=fs.readFileSync(M(f),'utf8'),n=0;for(const[id,mark,mk]of list){if(mark&&s.includes('"id":"'+mark+'"'))continue;const L=s.split('\n'),i=L.findIndex(l=>l.includes('{"id":"'+id+'",'));if(i<0)throw new Error(f+': no '+id);
 const c=/,\s*$/.test(L[i])?',':'',o=JSON.parse(L[i].trim().replace(/,$/,''));const out=mk(o);L.splice(i,1,...out.map((q,k)=>'  '+JSON.stringify(q)+(k<out.length-1?',':c)));s=L.join('\n');n++}
 JSON.parse(s);fs.writeFileSync(M(f),s);console.log(f+': '+n+' fences opened')}
const cut=(o,id,a,b)=>[{...o,points:a},{...o,id,points:b}];
edit('mainst.json',[
 ['l429','l429b',o=>cut(o,'l429b',[[374,1772],[374,1880]],[[374,1970],[374,2030],[560,2030]])],
 ['l764','l764b',o=>cut(o,'l764b',[[374,902],[374,840]],[[374,750],[374,660.5],[440,660.5]])],
 ['l317','l317b',o=>cut(o,'l317b',[[2556,934],[2556,835.4],[2620,835.4]],[[2690,835.4],[2706,835.4],[2706,934]])],
 // the patio's tables stood in its new gate: the umbrellas 10 px west and 8 px east, the picnic table out on the lawn
 ['p318',null,o=>[{...o,x:2590}]],['p319',null,o=>[{...o,x:2674}]],['p320',null,o=>[{...o,x:2575,y:792}]]]);
edit('warehouse.json',[['w364','w364b',o=>[{...o,h:30},{...o,id:'w364b',y:120,h:30}]]]);
