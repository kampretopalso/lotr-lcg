const fs=require('node:fs'),assert=require('node:assert/strict');
const catalog=require('./expansions/inventory.json').MEC102.cards;
const data={...require('./cards.json'),oath:require('./expansions/oath.json')};
const src=['expansions/oath.js','engine.js','forecast.js'].map(f=>f==='engine.js'?require('./scripts/engine-source.cjs'):fs.readFileSync(f,'utf8')).join('\n');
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
  const c={sc:3,seed:752,d:0,first:0,easy,detail:false};
  if(n===1)init(c);else{
   c.seats=trios.slice(0,n).map(ids=>({ids,list:deckList(trios.indexOf(ids))}));t.init2(c)
  }
  S.setting=false;
  for(const s of S.players||[S])s.hand=[];
 };
 for(const n of [1,2,3,4])for(const easy of [true,false]){
  start(n,easy);
  assert.equal(S.q,O.raid);assert.equal(goal(),9);
  assert.equal(S.enc.length,easy?23:31);
  assert.deepEqual(S.stage.map(c=>c.i),[O.eaves]);assert.equal(S.oathTroop.i,O.troop);
  const all=S.enc.concat(S.stage,S.oathTroop);
  for(const c of catalog.filter(c=>c.pool==='encounter'&&['The Oath','The Goblins'].includes(c.set))){
   assert.equal(all.filter(x=>x.id===c.id).length,easy?c.easy:c.quantity)
  }
  const advanceBy=n===1?progress:t.progress2;
  // A location can be found in the discard pile and its victory value must survive removal.
  S.ed.push(...S.enc.filter(by(O.trail)));S.enc=S.enc.filter(c=>c.i!==O.trail);
  const searched=[];
  runAll(advanceBy(11),p=>{searched.push(p.p??0);return p.opts.findIndex(o=>o.c.i===(searched.length===1?O.trail:O.gate))>=0?choose(searched.length===1?O.trail:O.gate)(p):0});
  assert.deepEqual(searched,Array.from({length:n},(_,j)=>j));assert.equal(S.q,O.forest);assert.equal(goal(),12);assert.equal(S.progress,0);
  assert.equal(S.stage.length,n+1);assert(S.stage.some(by(O.trail)));
  runAll(advanceBy(12));assert.equal(S.q,O.forest);assert(oathBlocked());
  const trail=S.stage.find(by(O.trail));S.loc=pull(S.stage,trail);
  runAll(advanceBy(6));
  assert.equal(victory(),3);assert.equal(S.q,O.rear);assert.equal(goal(),6);
  const troop=S.stage.find(by(O.troop));assert(troop);assert(!S.oathTroop);
  assert.equal(enemies().length,n);assert.equal(S.progress,6);assert(!S.end);assert(oathBlocked());
  runAll(n===1?engage(troop):t.engage2(troop,0));
  assert(!(n===1?targets(card(32)):coop.targets(0,card(32))).includes(troop));
  assert.throws(()=>runAll(n===1?damage(troop,6):t.hurt2(troop,6)),e=>e===S.end&&e.win);
 }
 start();S.q=O.forest;S.loc=card(O.gate);const tr=card(O.trail);S.stage.push(tr);
 runAll(progress(6,tr));assert.equal(S.progress,2);assert.equal(S.loc,null);
 start();S.q=O.forest;const trail=card(O.trail);S.stage.push(trail);
 runAll(progress(6,trail),()=>1);assert.equal(S.progress,0);assert.equal(victory(),3);
 start(2);
 const a=card(O.runners),b=card(O.scavengers),troop=S.oathTroop;
 runAll(t.engage2(a,0));runAll(t.engage2(b,1));runAll(t.engage2(troop,0));
 assert.equal(atk(a),4);assert.equal(def(a),2);assert.equal(atk(b),1);assert.equal(def(troop),3);
 const spider=card(O.spiders);runAll(t.engage2(spider,0));
 S.team[1].t=S.team[4].t=true;assert.equal(atk(spider),3);
 let guard=S.team[0],sentinel=S.team[3];
 const prompt={opts:[{c:guard},{c:sentinel}]};combatPrompts.set(prompt,{kind:'defend',enemy:spider});
 assert.equal(forecast12(prompt,guard).power,4);assert.equal(forecast12(prompt,sentinel).power,3);assert(!guard.t);
 runAll(t.engage2(card(O.great),0));assert(guard.t);
 S.enc=[card(O.runners)];runAll(t.engage2(card(O.wargs),1));assert.equal(coop.foes(1).length,3);
 start();S.stage.push(card(O.grove),card(O.grove));assert.equal(danger(),8);
 S.hand=[card(15)];runAll(travel(),choose(O.grove));assert.equal(S.hand.length,0);assert.equal(danger(),4);
 start(2);S.stage=[card(O.grove)];S.players[0].hand=[t.piece(12,0)];
 runAll(t.travel2());assert(!S.loc);S.players[1].hand=[t.piece(13,1)];runAll(t.travel2());assert(S.loc);assert(S.players.every(p=>!p.hand.length));
 start();S.stage=[card(O.gate)];runAll(travel());assert.equal(S.hand.length,2);
 start();S.stage=[card(O.trail)];S.enc=[card(O.runners),card(O.gate)];runAll(travel());assert.equal(S.stage.length,2);assert.equal(S.loc.i,O.trail);
 start();S.stage=[card(O.camp)];S.enc=[card(O.runners),card(O.gate)];S.deck=[card(12)];runAll(travel());assert.equal(S.enc.length,1);assert(S.team.some(by(12)));
 start();S.phase=2;S.stage=[card(O.den)];S.enc=[card(O.great)];assert(abilities().includes(S.stage[0]));
 runAll(ability(S.stage[0]));assert(S.ed.some(by(O.den)));assert(S.fight.some(by(O.great)));assert(S.team[0].t);
 start();S.enc=[card(O.speed),card(O.gate)];let before=S.threat;runAll(reveal());assert.equal(S.threat,before+1);assert(S.stage.some(by(O.gate)));
 start();S.fight=[card(O.great)];S.enc=[card(O.speed),card(O.gate)];before=S.threat;runAll(reveal());assert.equal(S.threat,before);assert.equal(S.fight.length,0);assert.equal(S.enc.length,1);
 start(2);S.players.forEach((s,j)=>s.deck=[t.piece(72,j)]);S.enc=[card(O.scavengers)];runAll(t.reveal2());const scav=S.stage.at(-1);assert.equal(risk(scav),11);runAll(t.phase2(3));assert.equal(risk(scav),1);
 start(2);S.enc=[card(O.upon),card(O.runners)];S.ed=[card(154)];runAll(t.reveal2());assert.equal(S.fight.length,2);assert.equal(coop.foes(1).length,1);
 start();S.enc=[card(O.eyes)];S.team[0].q=true;before=S.threat;runAll(reveal(),p=>p.opts.length-1);assert.equal(S.threat,before+2);
 start();S.enc=[card(O.eyes)];S.team[1].q=true;runAll(reveal());assert.equal(S.team.length,2);
 start();S.enc=[card(150)];runAll(reveal());assert.equal(danger(),3);
 start();S.enc=[card(152)];runAll(reveal());assert(has(S.team[0],79));
 start();S.loc=card(O.eaves);S.team.push(card(7));S.team.at(-1).r=4;S.hand=[card(64),card(62)];
 S.enc=[card(O.arrows)];runAll(reveal(),p=>{assert.equal(p.title,'Obsidian Arrows');return 0});assert.equal(S.team[0].d,2);
 S.extra=0;runAll(shadow(card(O.great),[],card(O.troop)),()=>assert.fail('Cannot cancel'));assert.equal(S.extra,2);
 S.loc=null;S.enc=[card(O.upon),card(O.runners)];runAll(reveal(),p=>{assert.equal(p.title,'Goblins are Upon You!');return 0});
 start();let e=card(O.great);S.extra=0;
 runAll(shadow(e,[],card(O.spiders)));assert(S.team[0].t);assert.equal(S.team[0].d,2);
 runAll(shadow(e,[],card(O.great)));assert.equal(S.team[0].d,3);
 S.fight=[card(O.troop),card(O.runners)];runAll(shadow(e,[],card(O.upon)));assert.equal(S.extra,2);
 S.team.push(card(12));runAll(shadow(e,[],card(O.eyes)));assert.equal(allies().length,0);
 start();e=card(O.scavengers);S.fight=[e];S.enc=[card(O.runners),card(O.speed)];runAll(combat(),p=>p.title==='Bertahan'?0:p.title==='Pilih musuh'?p.opts.length-1:0);
 assert(S.stage.includes(e));assert(S.team[0].t&&S.team[1].t);assert.equal(S.enc.length,0);
 start(2);e=card(O.scavengers);runAll(t.engage2(e,0));e.sh=[card(O.runners)];S.enc=[card(O.speed)];runAll(t.defend(0,e));
 assert(S.stage.includes(e));assert(S.team[0].t&&S.team[1].t);
 console.log('The Oath · setup, search, gates, victories, travel, encounters, shadows and multiplayer effects passed');
}
