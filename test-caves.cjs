const fs=require('node:fs'),assert=require('node:assert/strict');
const catalog=require('./expansions/inventory.json').MEC102.cards;
const data={...require('./cards.json'),caves:require('./expansions/caves.json'),oath:require('./expansions/oath.json')};
const src = [require('./scripts/engine-source.cjs'), fs.readFileSync('forecast.js','utf8')].join('\n');
new Function('data','assert','catalog','const app={addEventListener(){}};\n'+src+'\n'+run.toString()+'\nrun()')(data,assert,catalog);
function run(){
 const t=coop.test;
 function runAll(it,choose=()=>0){
  let r=it.next(),steps=0;
  while(!r.done){
   const opt=choose(r.value);
   assert(++steps<100&&r.value.opts[opt],r.value.title);
   r=it.next(opt)
  }
  return r.value
 }
 const choose=i=>prompt=>prompt.opts.findIndex(o=>o.c?.i===i);
 const start=(n=1,easy=false)=>{
  const c={sc:4,seed:752,d:0,first:0,easy,detail:false};
  if(n===1)init(c);else{
   c.seats=trios.slice(0,n).map(ids=>({ids,list:deckList(trios.indexOf(ids))}));t.init2(c)
  }
  assert.equal(S.q,B.dark);assert.equal(goal(),8);
  assert.equal(S.enc.length,easy?25:33);
  const pool=S.enc.concat([B.chief,B.pillar,B.torch].map(i=>card(i)));
  for(const c of catalog.filter(c=>c.pool==='encounter'&&['The Caves of Nibin-Dûm','The Goblins'].includes(c.set))){
   assert.equal(pool.filter(x=>x.id===c.id).length,easy?c.easy:c.quantity,c.id)
  }
  runAll(n===1?setup():t.opening(c));
  assert.equal(S.enc.length,(easy?25:33)-n);
  assert.equal(new Set(S.stage.map(c=>c.name)).size,n);
  assert(S.stage.every(c=>c.type==='Location'));
  assert(caveTorch()&&!caveTorch().t);
  for(const s of S.players||[S])s.hand=[];
  S.setting=false;S.stage=[];S.phase=2
 };
 for(const n of [1,2,3,4])for(const easy of [true,false]){
  start(n,easy);
  const advanceBy=n===1?progress:t.progress2,hurt=n===1?damage:t.hurt2;
  runAll(advanceBy(9));assert.equal(S.q,B.surprise);assert.equal(S.progress,0);
  assert.equal(new Set(enemies().map(c=>c.name)).size,n+1);assert.equal(goal(),4*(n+1));
  let boss=S.stage.find(by(B.chief));assert.equal(atk(boss),2);
  runAll(hurt(boss,10));assert.equal(boss.d,0);
  S.phase=4;assert(enemies().every(e=>effectiveCost(e)===0));
  runAll(n===1?encounter():t.encounter2(),p=>p.title==='Hadapi musuh'?p.opts.length-1:0);
  assert.equal(S.fight.length,n+1);S.phase=5;
  runAll(advanceBy(goal()-4));assert.equal(S.q,B.surprise);
  runAll(hurt(S.fight.find(e=>e!==boss),30));assert.equal(S.q,B.chasm);
  assert(!enemies().some(by(B.chief)));S.fight=[];
  const pillar=S.stage.find(by(B.pillar));
  assert(pillar);assert.equal(def(pillar),2);
  assert.equal(pillarTargets(0)[0],pillar);
  if(n>1)assert(!pillarTargets(1).length);
  runAll(advanceBy(2,pillar));assert.equal(pillar.p,0);
  assert(!soloCave.canTravel(pillar));
  runAll((n===1?attack:t.attack2)(pillar,heroes().slice(0,3)));assert(pillar.d>=4);
  const wounds=pillar.d;S.phase=3;runAll(n===1?travel():t.travel2(),choose(B.pillar));
  assert.equal(S.loc,pillar);assert.equal(pillar.d,wounds-4);
  runAll(advanceBy(9));assert.equal(S.q,B.keepers);assert.equal(S.progress,0);
  boss=S.stage.find(by(B.chief));assert.equal(def(boss),4);assert.equal(risk(boss),4);
  // When the encounter discard is reshuffled, the location keeps its attack ability,
  // but the progress ban and advancement effect belonged to The Chasm.
  const again=card(B.pillar);S.stage.push(again);S.phase=5;
  assert(pillarTargets(0).includes(again));
  runAll(advanceBy(7));runAll(hurt(boss,10));assert.equal(boss.d,0);
  runAll(advanceBy(2,again));assert(!S.stage.includes(again));
  assert.equal(S.progress,7);assert.deepEqual(enemies().filter(by(B.chief)),[boss]);
  runAll(advanceBy(1));assert(!S.end);assert(!caveChiefSafe(boss));
  assert.throws(()=>runAll(hurt(boss,8)),e=>e===S.end&&e.win)
 }
 // Keep the real prompts, discards and controls, changing only the next draw.
 for(const n of [1,4]){
  const add=n===1?progress:t.progress2,draw=n===1?reveal:t.reveal2;
  const top=(...ids)=>S.enc.unshift(...ids.map(i=>card(i)));
  start(n);
  const mine=card(B.mine),tunnels=card(B.tunnels);
  S.stage.push(mine,tunnels);
  runAll(add(6));assert.equal(S.progress,4);
  top(O.runners,B.stairs);
  const torch=caveTorch();
  runAll(n===1?ability(torch):t.ability2(0,torch));
  assert(torch.t);assert.equal(mine.p,3);assert.equal(S.progress,4);
  assert(S.stage.some(by(O.runners)));assert.equal(S.enc[0].i,B.stairs);
  top(O.runners,B.mine);runAll(draw(),p=>p.title==='Eleanor'?1:0);
  assert.equal(S.progress,3);runAll(add(1));assert.equal(S.progress,3);
  S.round++;runAll(add(1));assert.equal(S.progress,4);
  top(B.lost);runAll(draw(),p=>p.title==='Eleanor'?1:0);assert(S.cave.lost);
  S.loc=card(B.stairs);top(B.passage);runAll(add(6));
  assert.equal(S.loc.i,B.passage);assert.equal(S.progress,4);
  runAll(n===1?phase(3):t.phase2(3));assert(!S.cave.lost);
  start(n);const paths=card(B.paths),l=card(B.passage);
  S.stage.push(paths,l);assert.equal(risk(l),5);
  top(B.stairs,B.warg,B.mine);runAll(add(3,paths),choose(B.stairs));
  assert.equal(risk(l),4);assert.deepEqual(S.enc.slice(-2).map(c=>c.i),[B.warg,B.mine]);
  const stairs=S.stage.find(by(B.stairs));runAll(add(3,stairs));assert.equal(stairs.p,0);
  top(B.warg);runAll(n===1?travel():t.travel2(),choose(B.passage));
  assert(caveTorch().t&&S.stage.some(by(B.warg)));assert.equal(S.loc,l);
  start(n);const s=S.players?.[0]||S;
  s.deck=[card(14)];top(B.mine);S.stage.push(card(B.dungeon));
  runAll(n===1?travel():t.travel2(),choose(B.dungeon));assert(S.stage.some(by(B.mine)));
  runAll(add(5));assert(S.team.some(by(14)));
  start(n);for(const seat of S.players||[S])seat.deck=[card(72)];
  top(B.ruin);runAll(draw(),p=>p.title==='Eleanor'?1:0);assert.equal(heroes().length,2*n);
  start(n);top(B.eyes);runAll(draw(),p=>p.title==='Eleanor'?1:0);assert(has(heroes()[0],B.eyes));
 }
 // Real handoff from Aragorn to Legolas. Nobody but the first player can start this attack.
 start(4);S.phase=5;S.q=B.chasm;const target=card(B.pillar);S.stage=[target];
 runAll(t.attackTurn(1),()=>assert.fail('Only the first player can attack the pillar'));
 const seats=[];
 runAll(t.attackTurn(0),p=>{
  if(p.title==='Pilih musuh')return choose(B.pillar)(p);
  if(p.sel.length)return 0;
  seats.push(p.p);return choose(p.p===0?0:4)(p)
 });
 assert.deepEqual(seats,[0,1]);assert.equal(target.d,4);assert.equal(S.progress,0);
 assert.equal(questReveals(4),5);
 start();S.phase=5;const h=heroes()[0];h.t=true;h.a.push(card(B.eyes));
 S.enc=[card(B.mine)];runAll(soloCave.watch());assert(S.stage.some(by(B.mine)));
 const w=card(B.warg);S.fight=[w];S.enc=[card(B.troll)];
 assert(runAll(soloCave.cancelWarg(w,0)));assert(S.stage.includes(w)&&S.stage.some(by(B.troll)));
 const boss=card(B.chief);S.q=B.keepers;S.progress=12;S.fight=[boss];
 runAll(soloCave.after(boss,0,{},0,0,false));assert.equal(S.progress,8);
 runAll(soloCave.after(boss,0,{},0,0,false),()=>1);assert(S.stage.includes(boss));
 const ctx={extra:0},before=S.threat;
 for(const i of [B.tunnels,B.mine,B.warg,B.passage,B.lost])runAll(soloCave.shadow(0,card(i),boss,[h],ctx));
 assert.equal(h.d,1);assert.equal(ctx.extra,3);assert.equal(attackHits(boss,20),0);
 const troll=S.stage.find(by(B.troll));pull(S.stage,troll);S.fight.push(troll);
 runAll(soloCave.after(troll,0,ctx,5,2,true));
 assert.equal(S.progress,5);assert.equal(S.threat,before+5);assert(S.stage.includes(troll));
 for(const n of [1,2,3,4])for(const legacy of [false,true]){
  start(n,true);
  markSession(S.cfg,legacy?{rules:11}:null);
  assert.equal(rulesFor(S.cfg),legacy?11:16);
  const engageHere=(c,p=0)=>runAll(n===1?engage(c):t.engage2(c,p));
  const troop=card(O.troop),scout=card(O.scavengers),wargs=card(O.wargs);
  S.enc=[scout,card(B.mine)];S.stage=[troop,wargs];
  engageHere(troop);engageHere(wargs);
  assert.equal(S.enc.length,legacy?2:1);
  assert.equal(S.fight.includes(scout),!legacy);
  if(legacy)engageHere(S.enc.shift());
  assert.equal(atk(scout),scout.attack+Number(!legacy));
  assert.equal(def(scout),scout.defense+Number(!legacy));
  assert.equal(atk(troop),troop.attack);
  if(n>1){
   const other=card(O.scavengers);engageHere(other,1);
   assert.equal(atk(other),other.attack);assert.equal(def(other),other.defense)
  }
  const rock=S.enc[0];engageHere(card(O.wargs));
  assert.equal(S.ed.includes(rock),!legacy);
  pull(S.fight,troop);assert.equal(atk(scout),scout.attack);
 }
 console.log('Caves · 1–4 pemain, standar dan mudah · 8 jalur empat tahap selesai')
}
