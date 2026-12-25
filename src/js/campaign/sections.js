//# campaign/sections.js — Campaign sections (SEC) and progress
// ---------- campaign story: 5 sections, each opens with one map, then the rest in any order ----------
// -1 = a slot for a map that isn't made yet (shown as COMING SOON)
var SEC=[
{n:'Hometown',sub:'Where it all started',m:[0,22,3,1,14,15],c:'#8fd16a',c2:'#6cb04c',cl:'#a4855a',th:'home'},
{n:'Wrong Turn',sub:'The road out goes bad',m:[8,2,9,10,16],c:'#7a8a74',c2:'#5e6e5a',cl:'#5a4a40',th:'spook'},
{n:'Zombville',sub:'The city has fallen',m:[11,12,13,17,18],c:'#9aa6b4',c2:'#7e8a98',cl:'#5e6670',th:'city'},
{n:'Countryside',sub:'Out where the roads end',m:[7,4,6,19,20,21],c:'#d8c070',c2:'#bca456',cl:'#8a6a3a',th:'farm'},
{n:'Island',sub:'The last place to run',m:[23,24,25,26,27,28,5],c:'#f0d890',c2:'#d8bc70',cl:'#a8885a',th:'isle'}];
var SORD=SEC.reduce((a,s)=>a.concat(s.m.filter(m=>m>=0)),[]);
var OLDC=[0,3,1,8,2,9,10,11,12,13,4,7,6,5];
// beaten maps: one bitmask per difficulty (0 easy · 1 medium · 2 hard); old saves are converted from their campaign progress
function bmOf(A){if(!A)return[0,0,0];if(!A.bm){const b=[0,0,0];for(let d=0;d<3;d++){const n=Math.min(cpD(A,d),OLDC.length);for(let i=0;i<n;i++)b[d]|=1<<OLDC[i]}A.bm=b}return A.bm}
// Map 5 is the last battle since Dec 24, 2026; before that it was the Neighborhood. Who had beaten THAT still has its bit (5): it goes on opening what it opened (bEv), but the battle has a mark of its own,
// bit 30 of the same masks, so that nobody finds it won already. (Saves, account codes and split screen's team all carry the whole masks)
const FINB={5:30},bRaw=(A,d,b)=>{const m=bmOf(A);for(let k=d;k<3;k++)if(m[k]>>b&1)return 1;return 0},bEv=(A,d,m)=>bBt(A,d,m)||(FINB[m]!=null&&m>=0?bRaw(A,d,m):0);
function bBt(A,d,m){if(m<0)return 0;if(cmIs(m)){if(CREP&&CREP.key===m)return bBt(A,d,CREP.o);const id=cmIdOf(m);return id?ccBt(A,d,id):0}return bRaw(A,d,FINB[m]==null?m:FINB[m])}
// custom maps keep their own record (A.cmc); the masks only ever hold built-in map numbers
function bmSet(A,d,m){if(cmIs(m)){if(CREP&&CREP.key===m)return bmSet(A,d,CREP.o);return ccMark(A,d,cmIdOf(m))}if(m>=0&&m<MP.length){slInit(A);bmOf(A)[d]|=1<<m|(FINB[m]!=null?1<<FINB[m]:0)}}
// a custom map's section is the one its slot is in (a replaced map's is the original's)
function secOf(m){if(cmIs(m)){if(CREP&&CREP.key===m)return secOf(CREP.o);const e=ccOfKey(m);return e?e.s:-1}return SEC.findIndex(s=>s.m.includes(m))}
function secDone(A,d,s){return SEC[s].m.every(m=>m<0||bBt(A,d,m)||secLate(A,d,m))}
// maps that joined a section after it was made (the Black Iron Foundry, map 16, took Wrong Turn's free slot; Zombville Stadium, map 17,
// took Zombville's fourth; Zombville General, map 18, its fifth; Lost Vegas and Last Stop Junction, maps 19 and 20, the Countryside's fourth and fifth; Port Mortem, map 21, its sixth and last; Jones Farm, map 22, Hometown's second; Landfall, map 23, the Island's first): an account that had already beaten the rest of that section keeps it finished, so nothing that was open
// closes; the map itself stays to be played.
// A.slt = {map: bits} (bit d = difficulty d) is worked out once per map per account from the progress it had before it beat anything
// more: at its first win after the update (bmSet) or the first time the section is checked, whichever comes first. (It was A.sl until
// Nov 2026, which the mastery screen also uses for its Zombie-Slayer looks, so it starts over under its own name.)
const SLATE={16:[8,2,9,10],17:[11,12,13],18:[11,12,13,17],19:[7,4,6],20:[7,4,6,19],21:[7,4,6,19,20],22:[0,3,1,14,15],23:[5]};
// Landfall opens the Island since Dec 23, 2026; before it the Neighborhood did: whoever had the Island open by then keeps the Neighborhood open. SEVER = {map: the section it used to open};
// A.slt['o'+map] = bits, worked out at the same moment as the others
const SEVER={5:4};
// Whoever had finished a section before one of its maps came finished it before the ones that came after that map, too (their list holds the earlier one, which such an account need not have beaten):
// so a late mark goes on to them. (Without this the Countryside's last two, added together, closed the Island on Dec 23, 2026 for whoever had not beaten anything on it yet.)
// A.slt.v 2: the port's mark from the test builds before it moved here is worked out anew (never in the public game)
// A.slt.v 3 (Dec 25, 2026): five maps came between Landfall and the last one. Until then beating Landfall opened the last one: whoever had done that by then keeps it open
function slInit(A){if(!A)return;if(!A.slt||typeof A.slt!='object'||Array.isArray(A.slt))A.slt={};if(!(A.slt.v>=2)){delete A.slt.o5;delete A.slt[21];A.slt.v=2}
 if(A.slt.o5==null){A.slt.o5=0;for(const m in SEVER){let b=0;for(let k=0;k<3;k++)if(secOpen(A,k,SEVER[m]))b|=1<<k;A.slt['o'+m]=b}}
 for(const m in SLATE){if(A.slt[m]==null){let b=0;for(let k=0;k<3;k++)if(SLATE[m].every(q=>bEv(A,k,q)))b|=1<<k;A.slt[m]=b}for(const q of SLATE[m])if(A.slt[q])A.slt[m]|=A.slt[q]}
 if(A.slt.v<3){A.slt.v=3;for(let k=0;k<3;k++)if(bBt(A,k,23)&&secOpen(A,k,4))A.slt.o5|=1<<k}}
function secLate(A,d,m){if(!SLATE[m]||!A)return 0;slInit(A);for(let k=d;k<3;k++)if(A.slt[m]>>k&1)return 1;return 0}
function secOpen(A,d,s){for(let k=0;k<s;k++)if(!secDone(A,d,k))return SEC.slice(s).some(q=>q.m.some(m=>m>=0&&bEv(A,d,m)))?1:0;return 1}
// a custom slot opens with the rest of its section (once the section's first map is beaten); it never blocks anything
// the last maps of a section (SFIN) open only once every map before them in their section is beaten: Zombville General, the escape from the city; in the Countryside Last Stop Junction and after it
// Port Mortem, where its railroad ends: the last place on the mainland, whose boat is the way to the Island (the owner, Dec 23, 2026: "it's actually how you leave to go to the island")
// The Island is one way from the beach to its end, map after map (Dec 25, 2026): the ruins, the quarry, the volcano, the two halves of the secret base under it, the last battle
const SFIN={18:1,20:1,21:1,24:1,25:1,26:1,27:1,28:1,5:1};
function mOpen(A,d,m){if(cmIs(m)&&!(CREP&&CREP.key===m)&&!ccOfKey(m))return 0;const s=secOf(m);if(s<0||!secOpen(A,d,s))return 0;if(SFIN[m]){if(bEv(A,d,m)||!finLeft(A,d,m).length)return 1;if(SEVER[m]===s){slInit(A);for(let k=d;k<3;k++)if(A.slt['o'+m]>>k&1)return 1}return 0}const f=SEC[s].m[0];if(m==f||bBt(A,d,f)||SEVER[m]===s&&bBt(A,d,m))return true;if(SEVER[m]===s){slInit(A);for(let k=d;k<3;k++)if(A.slt['o'+m]>>k&1)return true}return false}
// what is still to beat before a section's last map opens
function finLeft(A,d,m){const L=SEC[secOf(m)].m;return L.slice(0,L.indexOf(m)).filter(q=>q>=0&&!cmIs(q)&&!bBt(A,d,q))}
function cFront(A,d){A=A||S.ac;d=d??DIF();const m=SORD.find(m=>mOpen(A,d,m)&&!bBt(A,d,m));return m!=null?m:SORD[SORD.length-1]}
function cBeat(A){return SORD.filter(m=>bBt(A,0,m)).length}
// what the end screen offers next: the next open map you haven't beaten yet
function campNx(){const A=S.ac,d=DIF(),cm=cCampId(),m=SORD.find(k=>k!==cm&&mOpen(A,d,k)&&!bBt(A,d,k));return m!=null?m:null}
