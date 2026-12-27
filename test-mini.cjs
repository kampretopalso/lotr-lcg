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
function roster(n,seed,easy=true){
 const ids=trios[4],config={id:'mini-'+n,party:ids,first:0,sc:3,d:4,easy,seed,detail:false,camp:{...freshCamp(ids,'test-mini'),mini:true}};
 if(n>1)config.seats=[ids,trios[5],[3,5,7],[2,8,10]].slice(0,n).map(ids=>({ids,list:buildDeck(ids,3)}));
 return config
}
const seats=()=>S.players||[S];
for(const n of [1,2,3,4])for(const easy of [true,false]){
 const c=roster(n,12,easy);c.first=n-1;
 const launch=conf=>{if(n===1)init(conf);else tr.init2(conf)};
 launch(c);
 assert.equal(S.enc.length,easy?24:32);assert.equal(S.enc.filter(by(M.stalk)).length,1);
 run(n===1?setup():tr.opening(c));
 assert.equal(new Set(S.paths.adapt).size,n);
 assert.equal(gear().filter(x=>M.adapt.includes(x.i)).length,n);
 assert(!S.team.some(by(131)));assert.equal(seats()[0].deck.length,44);
 const owner=S.team.find(x=>x.a.some(by(M.lore)));
 owner.d=1;
 run(n===1?ability(owner.a[0]):tr.ability2(owner.ctrl,owner.a[0]));
 assert.equal(owner.d,0);assert.deepEqual(S.paths.used,[M.lore]);
 assert.equal(seats()[n-1].hand.length,3);assert(match(owner,'Lore'));
 assert(!c.camp.paths);
 S.end={win:true};S.paths.tokens=easy?5:6;
 const after=n===1?conclude().camp:coop.summary();
 assert.deepEqual(after.paths.burdens,easy?[M.stalk]:[M.stalk,M.guilt]);
 const cc={...c,sc:4,camp:after};
 launch(cc);assert.equal(S.enc.length,easy?27:36);
 assert.equal(S.enc.filter(by(M.shiny)).length,1);assert.equal(S.enc.filter(by(M.stalk)).length,1);
 assert.equal(S.enc.filter(by(M.guilt)).length,easy?0:1);
 run(n===1?setup():tr.opening(cc),prompt=>{
  if(prompt.title==='Tangan awal')return 1;
  if(prompt.title==='Cave Torch')assert(seats().every(s=>s.hand.length===7&&s.hand.at(-1).i===M.waste));
  return 0
 });
 assert.deepEqual(S.paths.used,[M.lore]);
 assert(!after.paths.burdens.includes(M.shiny));
 assert(!seats().some(s=>s.hand.some(by(132))));
 const s=seats()[0],event=s.hand.at(-1);
 assert(phaseRestriction(event.i));S.phase=2;assert(!phaseRestriction(event.i));
 const before=seats().map(x=>x.threat);
 S.enc.unshift(card(B.stairs));
 run(n===1?use(event):tr.use2(0,event));
 assert.deepEqual(seats().map(x=>x.threat),before.map(x=>x-3));
 assert(S.stage.some(by(B.stairs)));assert(!S.paths.waste.includes(0));assert(!s.bin.includes(event));
 assert.equal(after.paths.waste.length,0);
 const e=card(M.stalk);S.stage.push(e);S.enc=[card(154)];S.ed=[card(154)];
 run(n===1?engage(e):tr.engage2(e,0));
 assert.equal(S.enc.length,0);assert.equal(S.ed.length,1);assert(S.stage.some(by(94)));
 const sh=card(M.stalk);e.sh=[sh];s.hand=[];
 run(n===1?shadow(e,[],sh):tr.shadow2(0,e,[],sh,{}));
 assert(S.stage.includes(sh)&&!e.sh.includes(sh));
 S.enc=[card(M.shiny),card(B.mine)];const prev=seats().map(x=>x.threat);
 for(const x of seats())x.hand=[];
 run(n===1?reveal():tr.reveal2(),p=>p.title==='Eleanor'||p.title==='Shiny Distraction'&&p.p>0?1:0);
 assert.deepEqual(seats().map(x=>x.threat),prev.map((x,j)=>x+(j?1:6)));
 assert(S.stage.some(by(B.mine)));
 S.enc=[card(M.guilt),card(B.stairs)];
 run(n===1?reveal():tr.reveal2(),p=>p.title==='Eleanor'?1:0);
 const host=heroes().find(h=>has(h,M.guilt));
 assert.equal(host.threat_cost,Math.max(...heroes().map(h=>h.threat_cost)));
 const g=host.a.find(by(M.guilt)),p=host.ctrl??0;host.r=2;assert.equal(g.type,'Attachment');assert(trait(g,'Adaptation'));
 run(n===1?ability(g):tr.ability2(p,g));assert(!host.a.includes(g));assert(S.ed.includes(g));assert.equal(g.type,'Treachery');assert.equal(host.r,0);
}
console.log('Mini · setup, tokens, costs, burdens and reveals across all eight modes');
for(const [i,name] of M.adapt.map(i=>[i,C[i].icon])){
 const c=roster(1,32);init(c);run(setup(),p=>p.title==='Pilih Adaptation'?p.opts.findIndex(o=>o.c.i===i):0);
 const h=heroes()[0],a=h.a.find(by(i));assert(match(h,name));assert(a);
 const target=heroes()[1];target.t=true;target.d=1;
 const foe=card(B.warg);S.fight.push(foe);
 S.stage=[card(B.mine)];h.r=2;
 run(ability(a));
 assert(S.paths.used.includes(i));assert(!abilities().includes(a));assert(match(h,name));
 if(i===M.lore)assert.equal(target.d,0);
 if(i===M.tactics){assert(!S.fight.includes(foe));assert.equal(h.d,1)}
 if(i===M.lead){assert(!target.t);assert.equal(h.r,1)}
 if(i===M.spirit){assert(h.t);assert.equal(S.stage[0].p,3)}
 S.end={win:true};const r=conclude();chooseMember(r,0,eligible(r,0).find(id=>id!==h.i));
 const conf=nextConfig(r,3);init(conf);run(setup());
 assert.equal(conf.camp.penalty,1);assert(S.paths.used.includes(i));assert(heroes()[0].a.some(by(i)));
 assert(!abilities().some(by(i)));assert.equal(heroes()[0].d,0);
 init(c);run(setup());assert.equal(S.paths.used.length,0)
}
init(roster(1,20));run(setup());const debtor=heroes()[0];debtor.a.push(card(M.guilt));
const oldThreat=S.threat;soloPaths.endRound();assert.equal(S.threat,oldThreat+2);
assert.equal(S.paths.tokens,1);
S.paths.waste=[0];const event=card(M.waste);S.phase=2;S.hand=[event];S.deck=[card(12)];run(use(event),()=>1);
assert.deepEqual(S.paths.waste,[0]);assert(S.bin.includes(event));assert.equal(S.hand[0].i,12);
S.end={win:true};S.sc=4;S.threat=40;run(soloPaths.resolve(),()=>assert.fail('40 must not earn a boon'));
S.threat=39;run(soloPaths.resolve(),()=>1);assert.equal(S.paths.high,39);assert.equal(S.paths.ranger.length,0);
console.log('Mini · all four Adaptations, replacement, retry and threshold 39/40');
function playChapter(conf,watch=()=>{},spend=false){
 inHub=selecting=false;prefs.forecast=true;
 const co=!!conf.seats;
 if(co)startDuo(conf);else start(conf);
 for(let steps=0;P&&!S.end;steps++){
  assert(steps<3000,P.title);
  watch(co);
  seenBy=P.p??null;
  let k=P.title==='Pilih Adaptation'?0:advice().k;
  if(spend&&P.mode==='window'&&S.phase===2&&P.opts.some(o=>o.c?.i===M.waste))k=P.opts.findIndex(o=>o.c?.i===M.waste);
  if(spend&&P.title==='No Time to Waste!')k=0;
  (co?coHist:hist).push(k);P=(co?coIt:it).next(k).value
 }
 assert(S.end?.win,S.end?.msg);
 if(co)duoSave();else save()
}
const resumed=new Set;
function reload(co){
 const key=P.title+'-'+S.sc;
 if(resumed.has(key)||!['Pilih Adaptation','Tangan awal','Cave Torch','Guilty Conscience','Shiny Distraction','The Fervor of Lore','Ranger Sense'].includes(P.title))return;
 const snapshot=()=>JSON.stringify([S.seed,S.enc,S.paths,S.team,S.players||S.hand,P]);
 const before=snapshot();resumed.add(key);
 if(co){duoSave();duoLoad(read8(coopSlot(coConfig)))}else{save();resumeStory(read8(journeyPrefix+cfg.camp.id));input12('close')}
 assert(before===snapshot(),key)
}
playChapter(roster(1,2),reload);assert.equal(S.paths.tokens,11);
action('jr-next');assert.equal(rest.sc,4);assert(rest.camp.paths.burdens.includes(M.guilt));
let fileMini=read8(journeyPrefix+cfg.camp.id);
resumeStory(fileMini);assert.equal(rest.sc,4);action('jr-book');input12('close');
const exp=encodeCampaign(fileMini),copyMini=readCampaign(exp);assert.equal(copyMini.rest.sc,4);
const nextMini=nextConfig(rest,292);
playChapter(nextMini,reload);
action('jr-next');assert(rest.camp.completed);assert.equal(rest.camp.log.length,2);
fileMini=read8(journeyPrefix+cfg.camp.id);
assert.equal(readCampaign(encodeCampaign(fileMini)).rest.camp.paths.high,43);
console.log('Mini · two full wins, journal, import and restores',resumed.size);
for(const [n,seed] of [[2,14],[3,2],[4,19]]){
 resumed.clear();
 playChapter(roster(n,seed),reload);
 assert.equal(S.paths.tokens,S.round-1);
 action('co-next');assert.equal(lobby.sc,4);assert.equal(lobby.camp.log.length,1);
 assert.equal(lobby.camp.paths.burdens.includes(M.guilt),n===3);
 const f=read8(coopSlot(coConfig));
 const restored=unpackJournal(JSON.parse(JSON.stringify(packJournal(f))));
 assert.deepEqual(restored.prep.camp.paths,lobby.camp.paths);
 duoLoad(restored);
 assert.equal(lobby.sc,4);action('co-start');assert.equal(S.sc,4);assert(S.paths.burdens.includes(M.shiny));
 for(let i=0;i<n;i++){
  assert.equal(P.title,C[S.paths.adapt[P.p]].name);
  coHist.push(0);P=coIt.next(0).value
 }
 assert.equal(P.title,'Tangan awal');reload(true);
 console.log('Mini · co-op journey and chapter two restored',n)
}
// Finish a controlled four-seat table through the regular actions and resolution prompts.
for(const high of [39,40]){
 const conf=roster(4,50);
 conf.sc=4;conf.detail=true;conf.camp.log=[{sc:3}];
 conf.camp.paths={adapt:[M.tactics,M.lore,M.spirit,M.lead],used:[],tokens:4,burdens:[M.stalk],waste:[],ranger:[]};
 const gen=coop.game(conf);let r=gen.next();
 while(S.setting)r=gen.next(0);
 const chief=card(B.chief);chief.ctrl=0;chief.d=5;
 S.stage=[];S.fight=[chief];S.q=B.keepers;S.progress=8;
 seats()[3].threat=high;
 while(r.value.title==='Bekal')r=gen.next(0);
 assert.equal(r.value.title,'Persiapan');
 r=gen.next(r.value.opts.findIndex(o=>o.c?.i===M.tactics));
 r=gen.next(r.value.opts.findIndex(o=>o.c===chief));
 if(high===39)for(let p=0;p<4;p++){
  assert.equal(r.value.title,'Ranger Sense');assert.equal(r.value.p,p);
  r=gen.next(p%2)
 }
 assert(r.done&&S.end.win);const resolved=coop.summary();
 assert.equal(resolved.paths.high,high);assert.deepEqual(resolved.paths.ranger,high===39?[0,2]:[]);
 assert(resolved.completed)
}
resumed.clear();
const earned=nextConfig(copyMini.rest,2466);
playChapter(earned,reload,true);
assert.equal(S.paths.high,39);assert.deepEqual(S.paths.waste,[]);assert.deepEqual(S.paths.ranger,[0]);
assert(resumed.has('Ranger Sense-4'));assert.equal(rangerGift(),exp.origin); // A copy shares its original reward entitlement.
const nextStory=roster(1,99);nextStory.camp.id='next';nextStory.camp.rangerFrom=rangerGift();
start(nextStory);assert.equal(P.title,'Ranger Sense');assert(!rangerGift());
P=it.next(0).value;assert.equal(S.deck.length+S.hand.length,51);
const ranger=[...S.deck,...S.hand].find(by(M.ranger));assert(ranger);
S.hand=[ranger];S.deck=[12,13,14,15,16].map(i=>card(i));run(use(ranger),p=>p.desc.startsWith('Ambil')?1:p.desc.startsWith('Pilih kartu urutan')?p.opts.length-1:0);
assert.deepEqual(S.deck.map(c=>c.i),[15,14,12,16]);assert.deepEqual(S.hand.map(c=>c.i),[13]);assert.deepEqual(S.paths.ranger,[]);
console.log('Mini · 39 threat, Ranger Sense accepted, one next campaign, top four reordered');

`)(assert,mem,localStorage,document,window)
