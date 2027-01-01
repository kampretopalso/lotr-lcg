const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('require','assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`
// Historical routes use the 12 Core heroes only, including the four-player fallback.
ownsDurin=false;ownsElves=false;
const readRoutes=n=>{
 const r=structuredClone(require('./routes'+n+'.json'));
 if(n===3)r[1].seq.splice(436,0,0);
 if(n===4){const f=require('./routes11.json').fourPlayerFinale;r[2].seq=f.seq;r[2].config.seed=f.seed}
 return r
};
function core(n,full=false){
 inHub=selecting=false;prefs.forecast=true;
 const routes=readRoutes(n);
 for(const [sc,r] of routes.entries()){
  if(n===1){
   if(!sc)start(setupRoster({party:trios[4],build:'preset',sc:0,easy:true,seed:r.seed,camp:{...freshCamp(trios[4],'solo-test'),...(full?{full:true}: {})}}),[],{rules:11});
   else start(nextConfig(rest,r.seed),[],{rules:11});
  }else if(!sc){
   if(full)r.config.camp.full=true;
   startDuo(r.config,[],{rules:11})
  }else{
   action('co-start');startDuo({...coConfig,seed:r.config.seed},[],{rules:11})
  }
  for(const k of r.seq){
   assert(P?.opts[k],'Illegal '+[n,sc,k,P?.title]);(n===1?hist:coHist).push(k);
   P=(n===1?it:coIt).next(k).value
  }
  assert(S.end?.win,'Chapter '+sc+' '+S.end?.msg);
  if(n===1)save();else duoSave();
  if(sc<2)action(n===1?'jr-next':'co-next')
 }
}
function extend(n){
 if(n===1)action(cfg.camp.full?'jr-next':'jr-extend');else action('co-next');
 const c=n===1?rest.camp:lobby.camp;
 assert(c.full&&!c.completed&&c.log.length===3);assert.equal(n===1?rest.sc:lobby.sc,3);
 return c
}
function launch(n,seed){
 if(n===1)start(nextConfig(rest,seed));
 else{action('co-start');startDuo({...coConfig,seed},[],{rules:11})}
}
function refillHeroes(){
 for(const [p,seat] of lobby.seats.entries())for(let j=0;j<3;j++){
  if(seat.ids[j]!=null)continue;
  let i=C.slice(0,12).findIndex((_,i)=>legalHero(p,j,i));
  assert(i>=0);action('co-pick-'+p+'-'+j+'-'+i)
 }
 assert(lobbyValid())
}
function run(it,choose=()=>0){
 let r=it.next();
 while(!r.done){const k=choose(r.value);assert(r.value.opts[k],r.value.title);r=it.next(k)}
 return r.value
}
function advanceStory(k){
 (duoPlaying?coHist:hist).push(k);
 P=(duoPlaying?coIt:it).next(k).value
}
function portable(file){
 const before=[S,P,lobby],slots=[...mem];
 const packet=JSON.parse(JSON.stringify(packJournal(file)));
 const restored=unpackJournal(packet);
 assert(restored.copy);assert.deepEqual(restored.hist,file.hist);
 assert.deepEqual([restored.round,restored.phase,restored.win],[file.round,file.phase,file.win]);
 assert.deepEqual([...mem],slots);
 assert.equal(S,before[0]);assert.equal(P,before[1]);assert.equal(lobby,before[2]);
 return restored
}
const promptRestores=new Set();
// These are ordinary option indices from the beginning of chapter V.
// Run via the same handoff, choice and save handlers as the local table.
function checkLegacy(legacy){
 // The pre-fix HTML produced these choices. Resume across a second save,
 // then start a fresh chapter without inheriting the legacy rules.
 const split=Math.floor(legacy.seq.length/2);
 duoLoad({config:{...coConfig,seed:legacy.seed},hist:legacy.seq.slice(0,split),rules:11});
 const mid=read8(coopSlot(coConfig));assert.equal(mid.rules,11);
 duoLoad(mid);assert.equal(seenBy,null);
 for(const k of legacy.seq.slice(split)){assert(P?.opts[k]);advanceStory(k)}
 assert.deepEqual([S.q,S.round,S.end?.win],[legacy.q,legacy.round,legacy.win]);
}
// Replay the unchanged v1.3.3 indices across the Fog and Chieftain corrections.
const oldRoutes=require('./tests/routes-v1.3.3.json');
function verifySchema14(config,seq){
 if(!seq)return;
 const split=Math.floor(seq.length/2);
 duoLoad({config:structuredClone(config),hist:seq.slice(0,split),rules:14});
 const saved=portable(read8(coopSlot(coConfig)));
 assert.equal(saved.rules,14);duoLoad(saved);
 for(const k of seq.slice(split)){assert(P?.opts[k]);advanceStory(k)}
 assert(S.end?.win);
}
function finishCaves(n,{seed,seq,legacy,seq12,seq13},standard=false){
 verifySchema14({...coConfig,seed},oldRoutes[(standard?'standard':'easy')+'-'+n+'-4']);
 if(legacy)checkLegacy(legacy);
 for(const [rules,prior] of [[12,seq12],[13,seq13]])if(prior){
  const split=Math.floor(prior.length/2);
  duoLoad({config:{...coConfig,seed},hist:prior.slice(0,split),rules});
  const before=portable(read8(coopSlot(coConfig)));
  assert.equal(before.rules,rules);duoLoad(before);
  for(const k of prior.slice(split)){assert(P?.opts[k]);advanceStory(k)}
  assert(S.end?.win)
 }
 startDuo({...coConfig,seed});
 const slot=coopSlot(coConfig),stages=new Set();
 let closed=0,helpers=0,visits=0,blows=0;
 assert(S.setting&&S.round===1);
 assert.equal(S.easy,!standard);
 assert.equal(S.players.length,n);
 if(standard){
  assert(heroes().every(h=>h.r===0));
  for(const [id,count] of [[B.troll,2],[B.paths,2],[B.eyes,1],[O.runners,2],[O.upon,1]])assert.equal(S.enc.filter(by(id)).length,count)
 }
 for(const [index,k] of seq.entries()){
  assert(P?.opts[k]&&!S.end,'Opsi tidak tersedia '+[n,index,P?.title,k]);
  if(['Urutan buangan','Urutan bayangan'].includes(P.title)&&!promptRestores.has(P.title)){
   const visible=seenBy!==null,snap=JSON.stringify([S,P,coHist]);
   duoLoad(read8(slot));assert.equal(seenBy,null);
   assert(snap===JSON.stringify([S,P,coHist]));promptRestores.add(P.title);
   console.log('Pemulihan tepat pada pilihan · '+P.title);
   if(visible)action('co-open')
  }
  if(!stages.has(S.q)){
   stages.add(S.q);
   const saved=read8(slot);
   assert.equal(saved.rules,16);
   const snap=JSON.stringify([S,P,coHist]);
   const copy=portable(saved);assert.deepEqual(copy.config.camp.log,coConfig.camp.log);
   if(standard){
    const pos=()=>JSON.stringify([P,S.team,S.players,S.paths,S.stage,S.enc,S.seed,S.q,S.progress]);
    const beforeRestore=pos();duoLoad(copy);assert.equal(seenBy,null);assert.deepEqual(JSON.parse(pos()),JSON.parse(beforeRestore))
   }
   duoLoad(saved);assert.equal(seenBy,null);assert(snap===JSON.stringify([S,P,coHist]))
  }
  if(seenBy===null){
   assert(!app.innerHTML.includes('data-u=')&&cache.size===0);
   action('co-open');closed++
  }
  assert.equal(seenBy,P.p);
  for(const [j,s] of S.players.entries())if(j!==P.p)for(const c of s.hand)assert(!cache.has(c.u));
  const c=P.opts[k].c;
  if(P.title==='Bantu dengan Ranged'&&c)helpers++;
  if(P.title==='Pilih musuh'&&cavePillar(c)){assert.equal(P.p,S.first);blows++}
  if(P.title==='Pilih lokasi'&&cavePillar(c)){assert(c.d>=4&&!S.loc);visits++}
  const hint=advice();assert(hint&&P.opts[hint.k],P.title);
  action('co-do-'+k);assert.equal(coHist.length,index+1)
 }
 assert.deepEqual([...stages],[B.dark,B.surprise,B.chasm,B.keepers]);
 assert(blows>=1&&visits===1&&closed>n);
 assert(S.end?.win&&S.progress>=8&&!enemies().some(by(B.chief)));
 assert(S.players.every(s=>!s.out&&s.threat<50));
 const archived=read8(slot),result=coop.summary();
 assert(archived.win&&archived.completed.completed);
 assert.deepEqual(portable(archived).completed.log,result.log);
 assert.deepEqual(result.log.map(l=>l.sc),[0,1,2,3,4]);
 assert.equal(result.paths.high,Math.max(...S.players.map(s=>s.threat)));
 assert.deepEqual(archived.completed.log,result.log);
 duoLoad(archived);assert.deepEqual(coop.summary(),result);
 assert(app.innerHTML.includes('Kampanye selesai · 5 bab'));
 console.log(standard?'Standar':'Mudah','Bab V',n,'pemain ·',seq.length,'keputusan ·',closed,'layar tertutup ·',helpers,'Ranged · ronde',S.round,'· ancaman',result.log[4].threat,'· kemajuan',S.progress)
}
function assertPool(c){
 assert(S.paths&&S.campaign);
 assert.equal(S.team.filter(by(131)).length,withMendor(c)?1:0);
 assert(!gear().some(by(134)));assert(!S.prison&&!S.mendor);
 assert.equal(S.enc.filter(by(c.burden)).length,1);
 assert.equal(S.enc.filter(by(M.stalk)).length,1);
 assert.equal(S.enc.filter(by(M.shiny)).length,Number(S.sc===4));
 for(const [id,h] of c.items){
  const bearer=heroes().find(by(h));
  if(bearer)assert(has(bearer,id));
  assert.equal(gear().filter(by(id)).length,c.items.filter(([i,j])=>i===id&&heroes().some(by(j))).length)
 }
 assert(heroes().every(h=>!c.fallen.includes(h.i)))
}
for(const n of [1,2,3,4]){
 mem.clear();core(n);
 const key=n===1?journeyPrefix+cfg.camp.id:coopSlot(coConfig);
 if(n===1){
  action('jr-next');resumeStory(read8(key));
  assert(app.innerHTML.includes('jr-extend'))
 }else{
  duoLoad(read8(key));assert(app.innerHTML.includes('co-next'))
 }
 const original=mem.get(key),c=extend(n);
 assert.equal(mem.get(key),original);
 assert.deepEqual(c.log.map(h=>h.sc),[0,1,2]);
 const copyKey=n===1?journeyPrefix+cfg.camp.id:coopSlot(coConfig);
 assert.notEqual(copyKey,key);
 if(n===1){
  assert.equal(readCampaign(encodeCampaign(read8(copyKey))).rest.sc,3);
  resumeStory(read8(copyKey));assert.equal(rest.sc,3);action('jr-support')
 }else{
  duoLoad(read8(copyKey));refillHeroes();action('co-support-0')
 }
 const replacements=n===1?0:lobby.seats.flatMap((s,p)=>s.ids.filter((id,j)=>id!==lobby.previous[p][j])).length;
 launch(n,1);assert.equal(S.sc,3);
 const camp=S.cfg.camp;
 assert.equal(camp.penalty,replacements);
 assertPool(camp);
 if(n>1)assert.equal(S.team.find(by(131)).ctrl,S.first);
 for(const [p,s] of (S.players||[S]).entries()){
  assert.equal([...s.hand,...s.deck].filter(by(132)).length,p===0?0:1);
  const ids=n===1?heroSet(cfg):coConfig.seats[p].ids;
  assert.equal(s.threat,squadThreat(ids)+replacements+(camp.personal?.[p]||0));
 }
 while(S.setting)advanceStory(0);
 assert.equal(S.paths.adapt.length,n);
 const snapshot=()=>JSON.stringify([S.team,S.paths,S.players||S.hand,S.seed,S.enc,P]);
 const before=snapshot();
 if(n===1){save();resumeStory(read8(copyKey))}
 else{duoSave();duoLoad(read8(copyKey));assert.equal(seenBy,null)}
 assert(before===snapshot());assert.equal(mem.get(key),original);
 console.log('Jurnal lama ·',n,'pemain, bab 4 dipulihkan · penalti',replacements,camp.personal||[])
}
// Play all five chapters with recorded seeds, without changing the deck or draws.
mem.clear();core(1,true);const oldKey=journeyPrefix+cfg.camp.id,oldData=mem.get(oldKey);
extend(1);
const key=journeyPrefix+cfg.camp.id;
for(const [sc,seed] of [[3,1],[4,275]]){
 launch(1,seed);assert.equal(S.sc,sc);assertPool(cfg.camp);
 if(sc===4)assert(S.enc.some(by(M.guilt)));
 const seen=new Set;
 while(P&&!S.end){
  assert(hist.length<2500);
  if(!seen.has(S.q)){
   seen.add(S.q);save();
   const before=JSON.stringify([S.seed,S.team,S.paths,S.enc,S.hand,P]);
   resumeStory(read8(key));input12('close');
   assert(before===JSON.stringify([S.seed,S.team,S.paths,S.enc,S.hand,P]));
  }
  advanceStory(advice().k)
 }
 assert(S.end?.win);assert.equal(seen.size,sc===3?3:4);
 save();action('jr-next');
 assert.equal(rest.camp.log.length,sc+1);
 assert.equal(!!rest.camp.completed,sc===4);
 assert.equal(rest.camp.reward,true);
 const exported=JSON.parse(JSON.stringify(encodeCampaign(read8(key))));
 assert.equal(exported.chapters.length,sc+1);assert(exported.full&&!exported.mini);
 assert.deepEqual(portable(read8(key)).rest.camp.log,rest.camp.log);
 const restored=readCampaign(exported);
 assert.deepEqual(restored.rest.camp.log,rest.camp.log);
 assert.deepEqual(restored.rest.camp.paths,rest.camp.paths);
 if(sc===4){
  const skip=structuredClone(exported);skip.chapters.splice(1,1);assert.throws(()=>readCampaign(skip));
  assert(app.innerHTML.includes('Lima kemenangan'))
 }
 assert.equal(mem.get(oldKey),oldData);
 console.log('Mirkwood Paths ·',sc+1,'kemenangan ·',seen.size,'tahap dimuat ulang')
}
// Exercise the other branch of Passage Through Mirkwood, hero removal and support.
mem.clear();core(1);extend(1);
const prior=structuredClone(rest);
const variant=structuredClone(prior);
variant.camp.burden=136;variant.camp.reward=false;variant.camp.include=false;
const variantCfg=nextConfig(variant,212);
init(variantCfg);run(setup());
assertPool(variantCfg.camp);assert(!S.team.some(by(131)));assert(![...S.deck,...S.hand].some(by(132)));
S.end={win:true};S.dead.push(pull(S.team,S.team.find(by(0))));
const fallen=conclude();
assert(fallen.camp.fallen.includes(0));assert(!fallen.camp.items.some(([,h])=>h===0));
assert(!eligible(fallen,0).includes(0));chooseMember(fallen,0,eligible(fallen,0)[0]);
const replacement=nextConfig(fallen,599);
init(replacement);run(setup());assert(!gear().some(permanent));assert(!S.team.some(by(131)));assert.equal(replacement.camp.penalty,1);
assert(S.enc.some(by(136)));assert(!S.enc.some(by(135)));
const invalid=structuredClone(variantCfg);invalid.camp.log.splice(1,1);assert.throws(()=>init(invalid));
const last=nextConfig(prior,700);
init(last);run(setup());
S.end={win:true};const cave=nextConfig(conclude(),810);init(cave);run(setup());
const m=S.team.find(by(131)),h=heroes().find(by(0));
S.phase=2;S.hand=[];S.stage=[];m.t=true;
run(progress(8));assert.equal(S.q,B.surprise);assert(!m.t&&S.hand.length===1);
const pillar=card(B.pillar);S.stage=[pillar];S.q=B.chasm;pillar.d=3;S.phase=5;h.d=1;
run(attack(pillar,[h]));assert(S.stage.includes(pillar)&&pillar.d>=4);assert.equal(h.d,0);
assert(!gear().some(by(134)));assert(has(h,137)&&has(h,133));
run(damage(m,3));assert(!S.end&&!S.team.includes(m));assert(!S.bin.includes(m));
console.log('Pool · Lingering Venom, fallen hero, prison, Valor, Scarred and Mendor');
for(const [n,seed4] of [[2,47],[3,256],[4,14]]){
 mem.clear();core(n,true);const before=mem.get(coopSlot(coConfig));
 const original=coopSlot(coConfig);
 extend(n);refillHeroes();launch(n,seed4);
 while(P&&!S.end&&coHist.length<2200){seenBy=P.p??null;advanceStory(advice().k)}
 assert(S.end?.win);duoSave();action('co-next');
 assert.equal(lobby.sc,4);assert.equal(lobby.camp.log.length,4);
 const oldPenalty=lobby.camp.penalty;
 assert.equal(lobby.camp.paths.burdens.includes(M.guilt),S.round>6);
 refillHeroes();assert(penalty2()>=oldPenalty);assert(!app.innerHTML.includes('undefined'));
 const temp=read8(coopSlot(coConfig));
 duoLoad(temp);assert(lobbyValid());
 for(let p=0;p<n;p++)action('co-fill-'+p);
 launch(n,100);assertPool(coConfig.camp);
 assert.equal(S.sc,4);assert.equal(P.title,C[S.paths.adapt[S.first]].name);
 while(S.setting)advanceStory(0);
 assert(S.players.every(s=>s.hand.concat(s.deck).filter(by(M.waste)).length===1));
 duoSave();duoLoad(read8(coopSlot(coConfig)));assert.equal(seenBy,null);
 assert.equal(mem.get(original),before);
 console.log(n,'pemain · bab 4 menang dan bab 5 dipulihkan');
 finishCaves(n,require('./routes-caves.json')[n]);
 assert.equal(mem.get(original),before);
 // Controlled finale on the five-chapter journal. Give seat 0 the unused Tactics action.
 const conf=structuredClone(coConfig);
 conf.detail=true;conf.first=0;
 const pool=conf.camp.paths;
 pool.adapt=[M.tactics,M.lore,M.spirit,M.lead].slice(0,n);
 pool.used=[];
 const gen=coop.game(conf);let r=gen.next();
 while(S.setting)r=gen.next(0);
 const chief=card(B.chief);chief.ctrl=0;chief.d=5;
 S.stage=[];S.fight=[chief];S.q=B.keepers;S.progress=8;
 for(const s of S.players)s.threat=39;
 while(r.value.title==='Bekal')r=gen.next(0);
 assert.equal(r.value.title,'Persiapan');
 r=gen.next(r.value.opts.findIndex(o=>o.c?.i===M.tactics));
 r=gen.next(r.value.opts.findIndex(o=>o.c===chief));
 for(let p=0;p<n;p++){
  assert.equal(r.value.title,'Ranger Sense');assert.equal(r.value.p,p);
  r=gen.next(p%2)
 }
 assert(r.done&&S.end.win);
 const finalCamp=coop.summary();
 assert(finalCamp.completed&&finalCamp.full);
 assert.deepEqual(finalCamp.log.map(v=>v.sc),[0,1,2,3,4]);
 assert.deepEqual(finalCamp.paths.ranger,n===2?[0]:[0,2]);
 assert.equal(finalCamp.burden,coConfig.camp.burden);
 console.log(n,'pemain · resolusi terkendali, hadiah per pemain dan lima bab tercatat');
}

// All five chapters start from the Standard lobby. Only the shuffle seed
// is fixed. Custom decks go through the deck builder between chapters.
function playStandard(n,chapters){
 main8();clear8();prefs.forecast=true;
 duoHome(true);action('co-size-'+(n-2));action('co-level-1');
 assert.equal(chapters.length,5);
 let journey;
 for(const [sc,route] of chapters.entries()){
  if(sc){
   action('co-next');refillHeroes();
   for(let p=0;p<n;p++){
    action('co-fill-'+p);
    const list=route.lists?.[p];
    if(!list)continue;
    assert.equal(list.length,50);
    assert(deckStatus(lobby.seats[p].ids,list).ready);
    action('co-edit-'+p);dbChange([...list]);action('db-use');
    assert.deepEqual(lobby.seats[p].list,list);
   }
  }
  assert(lobbyValid());
  if(sc){
   const prep=portable(read8(coopSlot(coConfig))).prep;
   assert.deepEqual(prep.seats,lobby.seats);assert.deepEqual(prep.camp.log,lobby.camp.log)
  }
  const offer=!sc&&lobby.gift;
  action('co-start');
  if(offer){
   assert(modal.innerHTML.includes('co-legacy-0'));
   action('co-legacy-0')
  }
  assert.equal(coConfig.sc,sc);assert.equal(coConfig.easy,false);
  assert(coConfig.camp.full&&coConfig.camp.log.length===sc);
  assert.equal(coConfig.seats.length,n);
  if(!sc)journey=coConfig.id;
  assert.equal(coConfig.camp.origin,journey);
  if(sc===4){
   assertPool(coConfig.camp);
   finishCaves(n,route,true);
   continue
  }
  verifySchema14({...coConfig,seed:route.seed},oldRoutes['standard-'+n+'-'+sc]);
  startDuo({...coConfig,seed:route.seed});
  for(const [step,k] of route.seq.entries()){
   if(P?.title==='Urutan bayangan'&&!promptRestores.has(P.title)){
    const snap=JSON.stringify([S,P,coHist]);
    duoSave();duoLoad(read8(coopSlot(coConfig)));
    assert.equal(seenBy,null);assert(snap===JSON.stringify([S,P,coHist]));
    promptRestores.add(P.title);console.log('Pemulihan tepat pada pilihan · '+P.title)
   }
   assert(P?.opts[k]&&!S.end,'Bab '+(sc+1)+' pilihan '+step);advanceStory(k)
  }
  assert(S.end?.win);duoSave();
  const bookmark=read8(coopSlot(coConfig));
  assert(bookmark.win&&!bookmark.config.easy);
  duoLoad(bookmark);assert(S.end?.win)
 }
}
mem.clear();
const standardRoutes=require('./routes-standard.json'),journals=new Map();
for(const n of [2,3,4]){
 playStandard(n,standardRoutes[n]);
 for(const [slot,file] of journals)assert.equal(mem.get(slot),file);
 const slot=coopSlot(coConfig);
 assert(!journals.has(slot));
 journals.set(slot,mem.get(slot))
}
assert(promptRestores.has('Urutan bayangan')&&promptRestores.has('Urutan buangan'));

`)(require,assert,mem,localStorage,document,window)
