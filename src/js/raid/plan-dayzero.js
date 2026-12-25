//# raid/plan-dayzero.js — what happens where in Day Zero (RAID['builtin-dayzero']): who is in which room, what opens what, the task line, the voice, the way out; and what only this map does: the cells whose glass goes one after another, the frozen dead that thaw, the model that gets trampled, the one that hunts (Dec 25, 2026)
//# Rooms, corridors and doors are the tables at the head of world/s5-dayzero.js: a room's name there is its zone here, a door's name the door's id.
const DZPZ=(()=>{const Z={};for(const k in DZRR){const q=DZRR[k];Z[k]={r:q.r};if(q.n)Z[k].n=q.n;if(DZRSEE[k])Z[k].from=DZRSEE[k]}
 const cells=DZRC.filter(c=>/^[ns]/.test(c.k)),cut=(k,ax,at)=>{const r=Z[k].r,a=r.slice(),b=r.slice();a[ax+2]=at;b[ax]=at;Z[k]={...Z[k],r:a};Z[k+'b']={r:b,...(Z[k].from?{from:Z[k].from}:{})}};
 Z.hall={n:DZRR.hall.n,rs:[DZRR.hall.r,...cells.map(c=>[c.r[0],c.r[1],c.r[2],c.r[3]+(c.side=='n'?12:0)]).map((r,i)=>cells[i].side=='s'?[r[0],r[1]-12,r[2],r[3]]:r)],at:[2300,380]};
 Z.lab={n:DZRR.lab.n,rs:[DZRR.lab.r,...DZRC.filter(c=>c.k[0]=='p').map(c=>[c.r[0],c.r[1],c.r[2],c.r[3]+12])],from:DZRSEE.lab,at:[2700,3570]};
 cut('c3',1,1390);cut('c4',1,1400);cut('c5',0,2140);cut('tunnel',1,2800);Z.tunnelb={...Z.tunnelb};
 Z.obs={n:Z.obs.n,rs:[DZRR.obs.r,DZRR.first.r],at:[3620,2866]};delete Z.first;Object.assign(Z.lobby,{seen:1,safe:1});for(const k of['staff','ante','wash'])Z[k].safe=1;for(const k of['tunnel','tunnelb','pump','tunnel2','brk','road','fplink','beyond'])Z[k].hid=1;
 for(const k in Z)if(Z[k].from)Z[k].from=Z[k].from.flatMap(f=>Z[f+'b']?[f,f+'b']:[f]);return Z})();
// things that happen a moment later: [s, f]
const DZRLATE=[];
RAID[DZRID]={
 start:[290,420,0],scrap:6000,w0:16,w1:25,
 Z:DZPZ,
 D:{lobbye:{o:'lobbye'},decone:{o:'decone',by:'decon'},wardd:{o:'wardd'},officed:{o:'officed',by:'ward'},maild:{o:'maild',by:'use',need:'pass',t:'SHOW THE PASS',hard:1},maile:{o:'maile',by:'mail'},archd:{o:'archd'},letterd:{o:'letterd',by:'use',t:'PUSH THE SHELF'},
    modele:{o:'modele'},modelw:{o:'modelw',by:'model'},staffe:{o:'staffe'},c4nd:{o:'c4nd',by:'use',side:'c4',t:'OPEN'},c3s:{o:'c3s',side:['c5','c5b']},colds:{o:'colds'},coldcased:{o:'coldcased',by:'use',t:'OPEN THE COLD CASE'},colde:{o:'colde',by:'defrosted'},
    quarn:{o:'quarn'},quarw:{o:'quarw',by:'quar'},c8n:{o:'c8n',side:'c8'},obsd:{o:'obsd'},tanke:{o:'tanke'},tankw:{o:'tankw',by:'tanks'},r3e:{o:'r3e'},r3ne:{o:'r3ne',by:'r3',side:'react'},r3s:{o:'r3s',by:'r3'},shopd:{o:'shopd',by:'use',t:'OPEN THE WORKSHOP'},
    c10n:{o:'c10n',side:'c10'},c10s:{o:'c10s'},antew:{o:'antew'},labw:{o:'labw'},labe:{o:'labe',by:'none'},halle:{o:'halle',by:'none'},lobbys:{o:'lobbys',by:'none'},r3n:{o:'r3n',by:'none'},r3sw:{o:'r3sw',by:'none'},gate:{o:'gate',by:'none'},fpw:{o:'fpw',by:'none'},fpe:{o:'fpe',by:'none'}},
 E:{decon:{on:'enter:decon',seal:['lobbye'],w:[{z:[[0,5]],at:'rise'}],flag:'decon',scrap:200},
    ward:{on:'enter:ward',seal:['wardd'],w:[{z:[[0,10],[1,4],[53,1]],at:'spread'},{z:[[0,6],[3,3],[53,1]],at:'rise',left:4}],flag:'ward',scrap:500},
    mail:{on:'enter:mail',seal:['maild'],w:[{z:[[0,10],[2,2]],at:'spread'},{mb:[['?',1]],at:'rise',left:4}],flag:'mail',scrap:500},
    model:{on:'woke:model|trodden|near:1824,1960,200',seal:['modele'],w:[{z:[[0,9],[1,3]],at:Array.from({length:12},(_,i)=>[i<6?1552+i*44:1876+(i-6)*44,1974,-90]),as:'stand'},{mb:[['jug|crusher',1],['?',1]],at:'rise',left:4}],flag:'model',scrap:600},
    cold:{on:'defrost&in:cold',wait:1,wake:0,seal:['colds','coldcased'],w:[{z:[[0,20],[1,5],[2,5]],at:DZRFZ,as:'stand'},{mb:[['?',1]],at:'rise',dt:9}],flag:'cold',scrap:500},
    coldcase:{on:'case:cold',zone:'coldcase',seal:['coldcased'],w:[{z:[[0,1]],at:'hid',go:()=>{dzrBlockGo(1);DZRLATE.push([1.5,()=>dzrBlockGo(2)])}},{mb:[['jug|crusher|ovl',3]],at:[[3452,1692,90]],dt:1.5},{z:[[0,7],[1,3]],at:'rise',dt:5}],flag:'coldcase',scrap:900},
    quar:{on:'enter:quar',seal:['quarn'],w:[{z:[[54,3]],at:[[3462,2752,-20],[3240,2262,60],[2996,2430,70]]},{z:[[0,7],[1,3]],at:[[3300,2380,90],[3360,2700,0],[3120,2700,0],[3020,2560,0],[3080,2300,0],[3590,2460,0],[3380,2300,90],[3130,2480,90],[3290,2700,0],[3000,2740,0]],pre:1,as:'stand'},{z:[[54,1],[1,5]],at:'hid',left:4}],flag:'quar',scrap:500},
    tanks:{on:'enter:tanks',seal:['tanke'],w:[{z:[[0,8],[2,2]],at:'spread'},{mb:[['?',2],['?',2]],at:'rise',left:4}],flag:'tanks',scrap:700}},
 H:{r3:{at:[652,2250],z:'react',n:'REACTOR 3',t:'START REACTOR 3',T:[80,95,110],seal:['r3e'],rush:{mix:{0:6,1:3,2:2},gap:1,max:28,at:'hid'},half:{mb:[['?',2],['?',2]],at:'spread'},flag:'r3',go:'r3go',mid:'r3mid',done:'r3done',scrap:900}},
 C:{lobby:{z:'lobby',at:[[290,420],[330,420],[290,460],[330,460]]},staff:{z:'staff',at:[[1000,1200],[1040,1200],[1000,1240],[1040,1240]]},ante:{z:'ante',at:[[2300,3560],[2340,3560],[2300,3600],[2340,3600]]}},
 J:[{t:'GET DISINFECTED',at:'door:lobbye',till:'decon'},{t:'FIND THE WARD',at:'door:wardd',till:'ward'},{t:'GET A VISITOR’S PASS',at:[3434,1000],till:'pass'},{t:'BACK TO THE MAIL ROOM',at:'door:maild',till:'enter:mail'},{t:'GET THROUGH THE MAIL',at:'mail',till:'mail'},{t:'FIND THE MODEL ROOM',at:'door:modele',till:'enter:model'},{t:'SURVIVE THE MODEL ROOM',at:'model',till:'model'},{t:'THE STAFF ROOM IS SAFE',at:'door:staffe',till:'enter:staff'},{t:'GO THROUGH THE COLD STORE',at:'door:colds',till:'cold'},{t:'CROSS THE QUARANTINE',at:'door:quarn',till:'quar'},{t:'THE TANK HALL',at:'door:tanke',till:'tanks'},{t:'START REACTOR 3',at:'r3',till:'r3'},{t:'GO DOWN',at:'door:r3s',till:'enter:source'},{t:'GO ON',at:'ante',till:'enter:ante'},{t:'SEE DR. QUILL',at:'door:labw',till:'boss'},{t:'RUN',till:'out'}],
 F:{8:{o:'file-8'},9:{o:'file-9'},10:{o:'file-10'},11:{o:'file-11'},12:{o:'file-12'},13:{o:'file-13'}},V:{cold:{o:'case-cold',gun:21,e:'coldcase'}},S:[{on:'any:',k:'start2',dt:1.5},{on:'enter:decon',k:'decon'},{on:'enter:hall',k:'cells'},{on:'enter:ward',k:'ward'},{on:'enter:office',k:'office'},{on:'enter:mail',k:'mail'},{on:'enter:archive',k:'archive'},{on:'enter:model',k:'model'},{on:'trodden',k:'model2',now:1},{on:'golf',k:'model3',dt:2.5},{on:'model&near:1824,1600,300',k:'film'},{on:'enter:cold',k:'cold'},{on:'enter:quar',k:'mimic'},{on:'enter:tanks',k:'tanks'},{on:'near:652,2100,200&!r3',k:'r3near'},{on:'enter:source',k:'source',dt:2}],
 A:[{on:'defrost',dt:DZRFN.T,do:'flag:defrosted'},{on:'pass&in:hall',do:['flag:cellsopen','say:cellsopen']}],
 U:[{at:[3218,1862],r:70,t:'DEFROST THE DOOR',on:'!defrost',do:'flag:defrost'},{at:[3434,1000],t:'TAKE THE VISITOR’S PASS',on:'ward&!pass',do:'flag:pass'}],
 B:{quill:{z:'lab',on:'enter:lab',seal:['labw'],flag:'boss',scrap:1500,done:'boss2done',at:{}}},
 X:{on:'boss',way:[[3700,3570],[3930,3570],[3930,1850],[3760,1700],[3760,1520],[3930,1380],[3930,380],[1000,380],[560,420],[560,1640],[652,1900],[652,2100],[420,2100],[210,2110],[210,2420],[310,2600],[310,4074]],open:['labe','halle','decone','lobbye','lobbys','r3n','r3sw','gate'],shut:['labw','maild','wardd','c4nd'],gates:[{d:'gate',s:.88,T:14}],run:{mix:{0:5,1:4},gap:1.6,max:16},say:[[.02,'esc'],[.2,'esc1'],[.5,'esc2'],[.8,'esc3']],flag:'out',done:'last'},
 end:'out'
};
DZRTK.push(function dzrLater(S_,dt){for(let i=DZRLATE.length-1;i>=0;i--){const q=DZRLATE[i];if((q[0]-=dt)<=0){DZRLATE.splice(i,1);q[1]()}}});DZRTK0.push(()=>{DZRLATE.length=0});
