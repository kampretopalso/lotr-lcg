const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`
const run=(it,pick=()=>0)=>{
 let r=it.next(),i=0;
 while(!r.done){let k=pick(r.value);assert(r.value.opts[k]&&++i<200,r.value.title);r=it.next(k)}
 return r.value
};
const tr=coop.test;
function setup13(sc=0,n=2,first=1){
 const seats=[trios[4],trios[5],[3,5,7],[2,8,10]].slice(0,n).map(ids=>newDuoSeat(ids,sc));
 const config={sc,seats,id:'team',first,seed:234,easy:false,detail:false};
 markSession(config,null);tr.init2(config);S.setting=false;
 for(const s of S.players)s.hand=[];
 return config
}
const hero13=i=>heroes().find(by(i));
function mustEnd(it){const v=it.next();assert(v.done,v.value?.title)}
// One player may choose Aragorn first or fund him with Théodred.
// Recheck eligibility after every response, including when he initially has zero.
for(const r of [0,1]){
 setup13();const h=hero13(0),t=hero13(1);h.r=r;h.t=t.t=h.q=t.q=true;
 const it=tr.questResponses13([h,t]);let q=it.next().value;
 if(r){assert.equal(q.mode,'priority');q=it.next(q.opts.findIndex(o=>o.label==='Théodred')).value}
 assert.equal(q.title,'Théodred');q=it.next(0).value;
 assert.equal(q.title,'Aragorn');assert.equal(h.r,r+1);assert(it.next(0).done);
 assert(!h.t&&h.q&&h.r===r)
}
// Responses alternate, starting with P2 even if P1 led the attack.
// Passing once does not forfeit a later response if someone else acts.
for(const pass of [true,false]){
 setup13();const l=hero13(4),a=hero13(0);a.a.push(card(53));l.a.push(card(53));
 const it=tr.attackResponses13(card(94),[a,l]);let q=it.next().value;
 assert.equal(q.p,1);assert.equal(q.mode,'priority');
 q=it.next(pass?2:0).value;assert.equal(q.p,0);
 q=it.next(0).value;assert.equal(q.p,1);
 if(pass){assert.equal(q.mode,'priority');q=it.next(0).value}
 assert.equal(q.title,'Blade of Gondolin');assert(it.next(0).done);assert.equal(S.progress,4)
}
setup13();{
 const l=hero13(4),a=hero13(0);l.a.push(card(53));a.a.push(card(53));
 run(tr.attackResponses13(card(87),[a,l]),q=>q.opts.length-1);
 assert.equal(S.progress,0)
}
// Only one point of damage remains. A free response kills the enemy first,
// so no Swift Strike payment and no shadow resolution can follow.
setup13();{
 const s=tr.piece(43,1),e=card(94),swift=tr.piece(51,1);
 S.team.push(s);S.fight.push(e);e.ctrl=1;e.d=1;e.sh=[card(101)];
 S.players[1].hand=[swift];hero13(4).r=2;
 let it=tr.defend(1,e),q=it.next().value;
 q=it.next(q.opts.findIndex(o=>o.c===s)).value;
 assert.equal(q.title,'Respons pembela');assert.equal(q.p,1);
 assert(it.next(q.opts.findIndex(o=>o.label===s.name)).done);
 assert(!enemies().includes(e)&&S.players[1].hand.includes(swift)&&hero13(4).r===2);
 assert(S.ed.some(by(101)))
}
// Valor on the first player's ranged attacker can defeat an enemy before the
// other Valor triggers. Legolas did not kill it through combat damage.
setup13();{
 const l=hero13(4),a=hero13(0),e=card(94);e.ctrl=0;e.d=1;S.fight=[e];
 l.a=[card(133)];a.a=[card(133)];l.d=a.d=1;
 const it=tr.attack2(e,[a,l]),q=it.next().value;
 assert.equal(q.p,1);assert.equal(q.title,'Valor');assert(it.next(0).done);
 assert.equal(l.d,0);assert.equal(a.d,1);assert.equal(S.progress,0)
}
// Scarred forces elimination before optional responses to destruction.
setup13();{
 const h=hero13(4);h.a=[tr.piece(137,1)];hero13(0).a=[card(56)];
 const ally=tr.piece(43,1);S.team.push(ally);S.players[1].threat=49;
 const it=tr.hurt2(ally,99);const q=it.next().value;
 assert(S.players[1].out);assert.equal(q.title,'Horn of Gondor');assert.equal(q.p,0);
 assert(it.next(0).done);assert.equal(hero13(0).r,1)
}
// The first player orders both forced effects, even on another player's hero.
// Watchful Eyes triggers only for the heroes exhausted at this instant.
for(const first of [0,1]){
 setup13(4,3,2);
 const h=hero13(0);h.t=true;h.a=[card(B.eyes)];S.stage=[card(94)];
 const events=[];
 const it=combatEnd13(tr.firstChoice,()=>{},function*(){events.push('hit');pull(S.team,h)},function*(){events.push('reveal');hero13(4).a.push(card(B.eyes));hero13(4).t=true});
 const q=it.next().value;
 assert.equal(q.p,2);assert.equal(q.opts.length,2);assert(it.next(first).done);
 assert.deepEqual(events,first?['reveal','hit']:['hit','reveal'])
}
// Dungeon Torch can eliminate the controller first. Shadow Key goes first
// in the alternative, which wounds the hero before elimination.
for(const k of [0,1]){
 setup13(2,3,2);const h=hero13(0);
 h.a=[card(116),card(117)];S.players[0].threat=48;
 const it=roundEnd13(tr.firstChoice,()=>{},tr.threat2,tr.hurt2);
 const q=it.next().value;assert.equal(q.p,2);assert.equal(q.opts.length,2);
 assert(it.next(k).done&&S.players[0].out);assert.equal(h.d,k)
}
// A Fork in the Road is Forced (when), Mendor is optional (after).
// On the spider branch the mandatory search must finish before the draw.
for(const legacy of [true,false]){
 const config=setup13();if(legacy)markSession(config,{rules:11});
 S.seed=0;S.q=119;S.progress=goal();S.enc=[card(87),card(75)];
 const m=tr.piece(131,S.first);m.t=true;S.team.push(m);
 const it=tr.advance();let step=it.next();const order=[];
 while(!step.done){order.push(step.value.title);step=it.next(0)}
 const search=['Pilih laba-laba','Pilih laba-laba'];
 assert.deepEqual(order,legacy?['Mendor',...search]:[...search,'Mendor']);
 assert.equal(S.q,120);assert(!m.t)
}
{
 const config=setupRoster({sc:2,seed:32,easy:true,party:trios[4],build:'preset'});
 markSession(config,null);init(config);S.setting=false;
 const a=heroes()[0];a.a=[card(116),card(117)];const old=S.threat;
 const it=roundEnd13(ask,note,(_,n,t)=>threat(n,t),damage);
 assert.equal(it.next().value.title,'Efek akhir ronde');
 assert(it.next(1).done);assert.equal(a.d,1);assert.equal(S.threat,old+2)
}
// Verify the custom collection survives the same archive used by the offline UI.
for(const [deck,pack,flag] of [[6,"durin","durin"],[7,"elves","lorien"]])for(const n of [1,2,3,4]){
 mem.clear();main8();clear8()
 if(n===1)start(setupRoster({party:trios[deck],build:'preset',sc:0,easy:true,seed:411,camp:{...freshCamp(trios[deck],pack+'-test'),full:true,[flag]:true}}))
 else{duoHome(true);action('co-size-'+(n-2));action('co-'+pack+'-0');action('co-start');action('co-open');action('co-do-0')}
 const file=archiveRows()[0],copy=unpackJournal(JSON.parse(JSON.stringify(packJournal(file))))
 const conf=copy.config||copy.cfg
 assert.equal(conf.camp[flag],true)
 assert.deepEqual(copy.hist,file.hist)
 assert.deepEqual(conf.seats?.[0].ids||heroSet(conf),trios[deck])
 assert.deepEqual(conf.seats?.[0].list||listFor(conf),deckList(deck))
}
console.log('MEC103 + MEC104 campaign imports · 1–4 players')
// The same recorded decision must survive both a file round trip and a local
// reload. A broken checkpoint must leave even an open foreground game intact.
for(const n of [1,2,3,4]){
 mem.clear();main8();clear8();
 const team=n>1;
 if(team){duoHome(true);action('co-size-'+(n-2));action('co-start');action('co-open')}
 else start(setupRoster({party:trios[4],build:'preset',sc:0,easy:true,seed:411,camp:freshCamp(trios[4],'pair')}));
 const snapshot=()=> (team?coIt:it).viewFor(P.p??0);
 const capture=()=>({file:JSON.parse(JSON.stringify(packJournal(archiveRows()[0]))),view:snapshot()});
 const before=capture(),source=team?S.players[P.p].hand:S.hand;
 const tile=cache.get(source[0].u);
 assert(tile&&tile!==source[0]);
 (team?coRead:detailPage)(tile);
 assert(modal.open&&modal.innerHTML.includes(tile.name));
 if(team){
  lockDuo();
  assert(!cache.size&&!coPrev.size&&!modal.innerHTML&&!tip.innerHTML);
  assert.deepEqual(visibleCards(),[]);
  coRead(tile);action('co-do-0');
  assert(!modal.open&&!coHist.length);
  action('co-open')
 }
 action(team?'co-do-0':'o0');
 const after=capture();
 assert.notDeepEqual(before.view,after.view);
 if(team)assert.notEqual(after.view.active,before.view.active);
 for(const {file,view} of [before,after]){
  const current=S,prompt=P,controller=team?coIt:it,originals=[...mem];
  const f=unpackJournal(file);
  const load=team?duoLoad:resumeStory;
  assert.throws(()=>load({...f,phase:99}),/Ronde/);
  assert.throws(()=>load({...f,hist:[...f.hist,-1]}),/Pilihan ke-/);
  assert.equal(S,current);assert.equal(P,prompt);assert.equal(team?coIt:it,controller);
  assert.deepEqual([...mem],originals);
  load(f);
  if(team){
   assert.equal(seenBy,null);assert(!cache.size);assert.deepEqual(visibleCards(),[]);
   action('co-open')
  }
  assert.deepEqual(snapshot(),view);
  assert.deepEqual(visibleCards(),view.hand)
 }
}
console.log('Journal before and after a decision, protected handoff and failed loads · 1–4 players')
// Backup validation, refusal without edits, separate copy and protected hand.
for(const n of [1,2,3,4]){
 mem.clear();main8();clear8();
 if(n===1)start(setupRoster({party:trios[4],build:'preset',sc:0,easy:true,seed:411,camp:{...freshCamp(trios[4],'solo-test'),full:true}}));
 else{duoHome(true);action('co-size-'+(n-2));action('co-start');action('co-open');action('co-do-0')}
 const f=archiveRows()[0],path=n===1?journeyPrefix+cfg.camp.id:coopSlot(coConfig);
 const packet=JSON.parse(JSON.stringify(packJournal(f)));
 const expected=JSON.stringify([P,S.seed,S.team,S.players||S.hand]);
 const originals=[...mem],origin=mem.get(path);
 if(n===1)assert.deepEqual(unpackJournal(encodeCampaign(f)).hist,f.hist);
 const reject=fn=>{
  const bad=structuredClone(packet);fn(bad.payload);bad.check=journalCode(bad.payload);
  assert.throws(()=>unpackJournal(bad));assert.deepEqual([...mem],originals);
  assert.equal(JSON.stringify([P,S.seed,S.team,S.players||S.hand]),expected)
 };
 assert.throws(()=>unpackJournal({...packet,check:'bad'}));
 reject(b=>b.round++);reject(b=>b.win=true);
 reject(b=>(n===1?b.data.chapters[0]:b.data).hist.push(-1));
 reject(b=>{(n===1?b.data.chapters[0]:b.data).rules=100});
 if(n>1){
  reject(b=>b.data.config.seats[0].ids[0]=b.data.config.seats[1].ids[0]);
  reject(b=>b.data.config.seats[0].list=[999]);
  reject(b=>b.data.config.camp.log=[{}]);
  reject(b=>b.data.config.camp.penalty='<b>test</b>')
 }
 confirmJournal(unpackJournal(packet));action('v8-files');assert.deepEqual([...mem],originals);
 confirmJournal(unpackJournal(packet));
 const saveItem=localStorage.setItem;
 localStorage.setItem=()=>{throw Error('quota')};recoverJournal();localStorage.setItem=saveItem;
 assert.deepEqual([...mem],originals);assert(modal.innerHTML.includes('Gagal menyimpan'));
 confirmJournal(unpackJournal(packet));recoverJournal();
 const idx=saveRows.findIndex(f=>f.copy);assert(idx>=0);load8(idx);
 assert.equal(JSON.stringify([P,S.seed,S.team,S.players||S.hand]),expected);
 if(n>1)assert.equal(seenBy,null);
 assert.equal(mem.get(path),origin);assert.equal(archiveRows().length,3)
}
console.log('Journal 1–4P · preview, validation, isolated recovery, forced order and response priority passed');
`)(assert,mem,localStorage,document,window)
