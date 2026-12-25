const fs=require('fs');const html=fs.readFileSync(process.argv[2],'utf8');
const code=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
global.ImageData=class{constructor(d,w,h){this.data=d}};
const ctx=new Proxy({},{get:(t,k)=>k=='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(120)}):k=='measureText'?()=>({width:30}):(k=='createRadialGradient'||k=='createLinearGradient'||k=='createPattern')?()=>({addColorStop(){}}):()=>{},set:()=>true});
const mkEl=()=>({style:{setProperty(){}},dataset:{},innerHTML:'',className:'',getContext:()=>ctx,addEventListener(){},remove(){},width:0,height:0});
const els={};const docL={};global.document={hidden:false,getElementById:id=>els[id]||(els[id]=mkEl()),createElement:()=>mkEl(),addEventListener(e,f){(docL[e]=docL[e]||[]).push(f)}};
global.innerWidth=+process.argv[3]||390;global.innerHeight=+process.argv[4]||800;global.addEventListener=()=>{};global.localStorage={};global.requestAnimationFrame=()=>{};
global.Image=class{constructor(){this.complete=true;this.naturalWidth=1}addEventListener(){}};global.NOW_=0;global.performance={now:()=>global.NOW_};
// mock web audio
global.started=0;let nodes=0,errs=[];const P_=()=>({value:0,setValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nonfinite set '+v+' '+t)},linearRampToValueAtTime(v,t){if(!isFinite(v)||!isFinite(t))errs.push('nf lin')},exponentialRampToValueAtTime(v,t){if(!(v>0)||!isFinite(t))errs.push('bad exp '+v)},setTargetAtTime(){}});
const node=()=>{nodes++;return{connect(){},disconnect(){},start(){global.started++},stop(){},frequency:P_(),gain:P_(),detune:P_(),Q:P_(),pan:P_(),threshold:P_(),ratio:P_(),type:'',setPeriodicWave(){},buffer:null,loop:false}};
global.AT_=0;global.AudioContext=class{constructor(){this.state='running';this.sampleRate=8000;this.destination={}}get currentTime(){return global.AT_}createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createDynamicsCompressor(){return node()}createPeriodicWave(){return{}}createBuffer(c,n){return{getChannelData:()=>new Float32Array(n)}}resume(){}};
const ivs=[];global.setInterval=(f)=>{ivs.push(f)};global.TQ=[];global.setTimeout=(f,ms)=>{TQ.push([global.AT_+ms/1000,f])};
const out=code+`;S.tut=1;S.ac.bp=WP.map((_,i)=>i).filter(i=>WP[i].tr>0);S.ac.bpv=1;docL.pointerdown[0]();endIntro();
const ok=(c,m)=>{LOG((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const A=S.ac;A.un=[0];delete A.cp;delete A.bm;S.dlc=1;setGM('c');
const beat=m=>{bmSet(A,1,m)};
ok(mapOK(0)&&!mapOK(3)&&!mapOK(1)&&!mapOK(8),'fresh: only Suburb');
beat(0);ok(mapOK(22)&&mapOK(3)&&mapOK(1)&&mapOK(14)&&mapOK(15)&&!mapOK(8),'after Suburb: Jones Farm, School, Warehouse, Market, Main Street; Wrong Turn still closed');
beat(3);beat(1);beat(14);beat(15);ok(!mapOK(8),'Wrong Turn needs every Hometown map');beat(22);ok(mapOK(8)&&!mapOK(2)&&!mapOK(9),'Hometown done -> Deadway Highway only');
beat(8);ok(mapOK(2)&&mapOK(9)&&mapOK(10)&&mapOK(16)&&!mapOK(11),'after Highway: Graveyard, Mansion, Forest, Black Iron Foundry');beat(10);beat(2);ok(!mapOK(11),'still need the Mansion');beat(9);ok(!mapOK(11),'still need the Black Iron Foundry');beat(16);ok(mapOK(11)&&!mapOK(12),'Zombville opens at Urban Outskirts');
beat(11);ok(mapOK(12)&&mapOK(13)&&mapOK(17)&&!mapOK(7),'then City Park, Downtown + the Stadium');beat(13);beat(12);ok(!mapOK(7),'still need the Stadium');ok(!mapOK(18),'Zombville General waits for the rest of Zombville');beat(17);ok(mapOK(18)&&!mapOK(7),'then Zombville General, the finale');beat(18);ok(mapOK(7)&&!mapOK(4)&&!mapOK(6),'Countryside opens at Campground');
beat(7);ok(mapOK(4)&&mapOK(6)&&mapOK(19)&&!mapOK(20)&&!mapOK(5),'then Old West, Military Base + Lost Vegas; Last Stop Junction waits for the rest');beat(6);beat(4);ok(!mapOK(5)&&!mapOK(20),'still need Lost Vegas');beat(19);ok(mapOK(20)&&!mapOK(21)&&!mapOK(5),'then Last Stop Junction');beat(20);ok(mapOK(21)&&!mapOK(5),'where its railroad ends: Port Mortem, the finale, the last place on the mainland');beat(21);ok(mapOK(23)&&!mapOK(5),'and the boat from there reaches the Island: Landfall');beat(23);for(const[m,n]of[[24,'the ruins'],[25,'the quarry'],[26,'the volcano'],[27,'the secret base'],[28,'its lower half'],[5,'the last battle']]){ok(mapOK(m)&&!SEC[4].m.slice(SEC[4].m.indexOf(m)+1).some(q=>mapOK(q)),'then '+n+', and nothing behind it');beat(m)}
// whoever had finished a section before two maps joined it keeps the next one open (Dec 23, 2026: the Neighborhood had closed again for them)
{const B0=A.bm,L0=A.slt;const was=(maps,slt)=>{A.bm=[0,0,0];delete A.slt;if(slt)A.slt=slt;for(const m of maps)A.bm[1]|=1<<m};
const H=[0,3,1,14,15,8,2,9,10,16];
was(H.concat(11,12,13,17,18,7,4,6));ok(mapOK(5),'finished the Countryside when it had three maps: the Neighborhood stays open');ok(mapOK(19)&&!mapOK(20),'the two new maps are still there to be played, the finale after the other');
was(H.concat(11,12,13,17,18,7,4,6),{16:2,17:2,18:2,19:2,20:0});ok(mapOK(5),'also with the marks the last version saved');
was(H.concat(11,12,13));ok(mapOK(7)&&!mapOK(4),'finished Zombville when it had three maps: the Campground stays open');
was(H.concat(11,12,13),{16:2,17:2,18:0});ok(mapOK(7),'also with the marks saved when the Stadium joined');
was(H.concat(11,12,13,17,18,7,4));ok(!mapOK(5),'but not without the Military Base');
was(H.concat(11,12));ok(!mapOK(7),'nor Section 4 without Downtown');
A.bm=B0;if(L0)A.slt=L0;else delete A.slt}
S.dlc=2;ok(!mapOK(3)&&mapOK(0),'hard track separate: only Suburb');
S.dlc=1;CMV=null;mapId=8;play();ok(UIS=='cmap'&&ui.innerHTML.includes('WRONG TURN')&&ui.innerHTML.includes('Black Iron Foundry')&&!ui.innerHTML.includes('Coming Soon'),'Wrong Turn is full: the Black Iron Foundry is slot 5');CMV=null;mapId=11;play();ok(UIS=='cmap'&&ui.innerHTML.includes('ZOMBVILLE')&&ui.innerHTML.includes('Zombville General')&&!ui.innerHTML.includes('Coming Soon'),'Zombville is full: Zombville General is slot 5');CMV=null;mapId=7;play();ok(UIS=='cmap'&&ui.innerHTML.includes('COUNTRYSIDE')&&ui.innerHTML.includes('Lost Vegas')&&ui.innerHTML.includes('Last Stop Junction')&&ui.innerHTML.includes('Port Mortem')&&!ui.innerHTML.includes('Coming Soon'),'the Countryside is full: Lost Vegas, Last Stop Junction and Port Mortem are its last three');CMV=null;mapId=5;play();ok(UIS=='cmap'&&!ui.innerHTML.includes('Coming Soon')&&ui.innerHTML.includes('ISLAND')&&SEC[4].m.every(m=>ui.innerHTML.includes(MP[m].n)),'the Island is full: seven places');cGo('w');ok(ui.innerHTML.includes('Wrong Turn')&&ui.innerHTML.includes('Island'),'world map lists all 5 sections');
setGM('f');play();ok(UIS=='map'&&ui.innerHTML.includes('FREE PLAY'),'free play keeps the old map picker');
const D2=dec(enc(A));ok(D2&&D2.bm&&D2.bm[1]==A.bm[1],'account code keeps beaten maps');
delete A.bm;A.cp=5;A.cv=4;delete A.cpE;delete A.cpH;ok(bBt(A,1,8)&&bBt(A,1,2)&&!bBt(A,1,9),'old progress (5 maps) converts: Suburb..Graveyard beaten');
console.log('TOTAL errors',errs.length,errs);`;
globalThis.LOG=m=>require("fs").writeSync(2,m+"\n");new Function("docL","ivs","errs","started_",out)(docL,ivs,errs);
