//# raid/raid-files.js — the files one finds: their words, the reader, the album (Dec 25, 2026)
// Sixteen pieces of paper (one tape), seven in Iron Throat, nine in Day Zero. RAIDFL[n] = {h the heading, ty how it looks (hand, typed, print, photo, tape), w where it lay, t the words}. Found ones are the account's for good
// (A.rf, a mask: bit n-1), readable any time in the album. What is found and read in a run: R.fi.
const RAIDFL={
 1:{h:'LETTER HOME, NOT SENT',ty:'hand',w:'the barracks\' laundry',
  t:'Dear Mum, the pay is three times what the army gave. Nobody says who pays it. We guard a mountain. The food is good, the cook is a laugh, and the floors get mopped four times a day. We are not allowed to say the word volcano. It\'s warm, at least. Today everybody got a free flu shot. Nice people. Love, Tully'},
 2:{h:'THE NIGHT COOK\'S NOTE',ty:'hand',w:'the kitchen, beside a pot',
  t:'Soup is on, don\'t let it catch! Gone down to see the Doctor. They needed one healthy volunteer and he gets a HOUSE. A real one, with a porch. Plot 7. Back in ten minutes. Benny. PS: if I\'m late, salt.'},
 3:{h:'ORDER OF THE DAY No. 214',ty:'typed',w:'the brig',
  t:'1. The cook is fine. 2. Nobody has been bitten by the cook. 3. Whoever has been bitten by the cook reports to the infirmary. 4. The doors to the surface will be welded shut, for morale. 5. There is no reason to panic. That is an order. Gen. G. Panic'},
 4:{h:'INVOICE',ty:'print',w:'the motor pool\'s office',
  t:'1 volcano, used. 4,000 taps, gold. 1 golf course. 12 thrones, marble. 1 throne, marble, slightly bigger. 40,000,000 envelopes, cream. PAID IN FULL, in coins. (Accounts: there is a man with a bull\'s head on these coins. Do we take those?)'},
 5:{h:'SCRATCHED INTO THE WALL',ty:'photo',w:'the brig\'s last cell',
  t:'Day 3. All I did was open one of the letters. YOU HAVE WON A HOME, it says, and you rub the silver bit to see. I know what is in the silver bit. I loaded forty trucks of it. Day 4. Nobody brings the food any more. Day 5. Somebody came.'},
 6:{h:'RADIO LOG',ty:'typed',w:'the radio room',
  t:'MON Hometown calls, asks for help. Told them to hold the line. TUE the highway. Hold the line. WED Zombville, all lines at once. Hold the line. FRI the countryside, one caller. Hold the line. SAT nobody calls. SUN nobody calls. MON nobody calls. A note comes down from the top: Well done.'},
 7:{h:'THE MAP IN THE WAR ROOM',ty:'photo',w:'the war room',
  t:'Every town is on it and every town is crossed out, in the order they fell. Somebody used a ruler. One house in Hometown has a circle round it instead, and a note: STILL THERE. WHY? And a newer one, pressed harder: HE IS COMING THIS WAY.'},
 8:{h:'DIARY OF DR. QUILL, 1',ty:'hand',w:'her office',
  t:'It isn\'t an illness. It is a thing that does not let you stop. Cells that ought to die carry on. Think of it: nobody would ever have to die again! I told our benefactor. He laughed until the lamps shook. He says I may have anything I like. I asked for a window. There are no windows.'},
 9:{h:'DIARY OF DR. QUILL, 2',ty:'hand',w:'the observation room',
  t:'The cook stopped at 4:10. At 4:31 he got up. I was so happy I cried. He was hungry. I said: Benny, it\'s me. He looked at me the way one looks at soup. Our benefactor watched through the glass and clapped, slowly, four times. I have not slept since.'},
 10:{h:'SCRATCH CARD, SAMPLE',ty:'print',w:'the mail room',
  t:'CONGRATULATIONS! A home at PEARLY GATES could be YOURS! Rub the silver field with your finger. (The field says: SORRY. NOT THIS TIME.) Small print: every card wins. Please do not lick your finger. Or do.'},
 11:{h:'RETURNED MAIL',ty:'print',w:'the archive',
  t:'Returned to sender: D., Hometown: MAILBOX FULL. B., on the road: ADDRESS IS A TRUCK. No name, warehouse: ADDRESSEE IS A ROBOT. Horseman, the forest: REFUSED. LETTER FOUND WITH AN AXE IN IT. J., the farm: EATEN BY A PIG. G., the harbour: AT SEA. Remark: that makes a few too many.'},
 12:{h:'TWELVE LETTERS',ty:'photo',w:'behind the archive',
  t:'Twelve letters on very good paper, in twelve languages nobody speaks any more. All say the same: there will be a place for you, the air is clean, nobody will bother us, please come. All twelve were sent back. Eleven unopened. On the last, one line: Dear brother, please stop writing.'},
 13:{h:'WHO GETS WHICH HOUSE',ty:'print',w:'the model room',
  t:'Plot 7, with porch: General Panic. Plot 7, with porch: Dr. Quill. Plot 7, with porch: Benny, night kitchen. Plot 7, with porch: foreman Doug and crew (214). Plot 7, with porch: all drivers. In gold ink: Promise them the one with the porch. They all want a porch.'},
 14:{h:'RECORDING 88',ty:'tape',w:'the tank hall\'s gallery',
  t:'DOCTOR: And when everybody is gone? VOICE: Then it rains. A year or so. And then the streets are clean. DOCTOR: And then? VOICE: Then we have people over. DOCTOR: What people? VOICE: …Not people.'},
 15:{h:'DIG REPORT',ty:'typed',w:'the room of the source',
  t:'One jar, clay, sealed with lead, from the bottom of the flooded temple. Somebody went to a lot of trouble to put it there. Every statue above it had its face struck off, all in one week, by people in a hurry. Pictures on the wall: a guest brings a gift. People drink. People fall. People get up. We asked the gentleman who pays for the dig what he makes of it. He said: They were so close.'},
 16:{h:'DIARY OF DR. QUILL, LAST PAGE',ty:'hand',w:'before the main laboratory',
  t:'It was never a cure to him. It is a broom. I could have stopped it in March. There is one needle left in the drawer, the strong one. Somebody has to see how this ends, and I would like to be hard to get rid of.'}};
const RAIDFN=Object.keys(RAIDFL).length,RAIDFX='You opened every single one. So did they.';
const raidAcc=()=>S.ac||{},raidFileHad=n=>!!((raidAcc().rf|0)>>(n-1)&1),raidFilesN=()=>{let c=0;for(const n in RAIDFL)if(raidFileHad(+n))c++;return c};
// found: read now, and in the album for good (everybody at the table has read it)
function raidRead(R,f,p){const n=f.n,new_=!R.fi.has(n);R.fi.add(n);R.svs=1;if(f.o){raidPiece(f.o).st=1;const pp=raidPp(f.o);if(pp&&HS.PV)HS.PV.PP=HS.PV.PP.filter(q=>q!==pp)}for(const q of PL){const A=q.ac;if(A&&!A.g)A.rf=(A.rf|0)|1<<(n-1)}if(new_){raidEv('file',n);try{sv()}catch(e){}}sfx('rpaper',p.x,p.y,1);raidShowFile(n,p);if(f.D.say)raidSay(f.D.say)}
function raidShowFile(n,p){const F=RAIDFL[n];if(!F)return;if(MPn){p.rfr={n,t:0};p.inv=Math.max(p.inv||0,.5);return}mode='pause';L=R=null;duck(.5);ui.innerHTML='<div class="nx"><div class=ovm><div class=ovp><span class=cwk>FILE '+n+' OF '+RAIDFN+'</span><h2 class=ovt>'+F.h+'</h2><p class=ovn style="white-space:normal;max-width:34em">'+edEsc(F.t)+'</p><button class=go data-q=1 onclick="resume()">CLOSE</button></div></div></div>'}
Object.assign(SF,{rpaper:(t,d)=>{for(let i=0;i<5;i++)noise(t+i*.045+Math.random()*.02,.06,.16,d,'highpass',2400+i*300,3600,1,.004);return .4},
 rcbtn:(t,d)=>{osc('sine',150,60,t,.12,.5,d,.002);noise(t,.05,.3,d,'lowpass',900,300);for(const[o,f]of[[.3,392],[.62,294],[.94,392],[1.26,294]]){osc('square',f,f,t+o,.29,.10,d,.012);osc('sawtooth',f*1.006,f*1.006,t+o,.29,.07,d,.012)}return 1.7},
 rcpulse:(t,d)=>{osc('sine',48,30,t,1.6,.6,d,.02);osc('sawtooth',60,120,t,1.1,.16,d,.3);noise(t,1.2,.3,d,'lowpass',300,1800,.8,.25);osc('triangle',220,440,t+.9,.8,.14,d,.2);return 2}});
