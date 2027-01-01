require('./starter-suite.cjs')({
  code:'MEC104',deck:7,first:221,counts:[27,10,13],combinations:580
},function({ids,runStep,fresh,play,ally,put}){
  for(const [a,b] of [[227,72],[229,29],[239,64]])assert.throws(()=>deckStatus(ids,[a,a,b,b]),/Maksimal/)
  let [lord,lady,archer]=fresh()
  assert(!able(lady))
  const threat0=S.threat
  runStep(ability(lady))
  assert.equal(S.threat,threat0-1)
  assert.equal(S.hand.length,1)
  lady.t=false;assert(!abilities().includes(lady))
  assert(!targets(card(E.vilya)).length)
  assert.deepEqual(targets(card(E.wingfoot)),[archer])
  assert.deepEqual(targets(card(E.bow)),[archer])
  assert(reason(card(E.voices)))
  const ring=play(E.nenya)
  assert(match(lady,'Lore'))
  const discount=play(E.lorien)
  runStep(ability(discount))
  assert.equal(paymentProjection(card(E.guide),null).cost,1)
  assert.equal(actionPrice(card(E.refugee),null),1)
  const before=lord.r, guide=play(E.guide)
  assert.equal(actionPrice(card(E.guide),null),2)
  assert.equal(lord.r,before-1)
  assert.equal(wp(guide),guide.willpower+1)
  assert.equal(def(guide),guide.defense+1)
  assert(questReady(guide)&&questReady(lord))
  assert.equal(atk(guide),guide.attack+1)
  S.phase=2
  runStep(ability(ring))
  assert.equal(wp(lord),lord.willpower+4)
  assert(ring.t&&lady.t)
  const wing=put(E.wingfoot,archer)
  archer.t=true;runStep(soloElves.commit(archer));soloElves.reveal(card(90))
  assert(!wing.t&&archer.t);soloElves.reveal(card(87));assert(wing.t&&!archer.t)
  expireBonuses('phase');assert.equal(wp(lord),lord.willpower)
  expireBonuses('round');S.round++
  assert(!questReady(guide)&&!questReady(lord));assert.equal(wp(guide),guide.willpower)
  fresh()
  S.deck=[card(23),card(E.guide),card(E.refugee)]
  play(E.minstrel);assert.equal(S.hand[0].i,23)
  const t=S.threat
  play(E.handmaiden);assert.equal(S.threat,t-1)
  heroes()[0].t=true
  play(E.greenwood);assert(!heroes()[0].t)
  const lost=card(E.guide);S.bin.push(lost)
  play(E.orophin);assert(S.hand.includes(lost))
  const guard=ally(E.naith), refugee=ally(E.refugee);guard.t=true
  S.deck=[card(E.runner),card(E.runes)]
  play(E.tree)
  assert(!guard.t&&S.bin.includes(refugee)&&S.team.some(by(E.runner)))
  assert(reason(card(E.tree)).includes('sudah'))
  S.phase=2;assert(!reason(card(E.tree)))
  fresh()
  const back=ally(E.handmaiden);back.d=1;back.t=true
  const gear=card(35);runStep(attach(back,gear))
  S.hand.push(card(25))
  S.deck=[card(20),card(23),card(E.guide)]
  play(E.tree)
  assert(S.bin.includes(gear)&&S.bin.some(by(25))&&S.hand.includes(back))
  assert(!back.d&&!back.t&&!back.a.length)
  fresh()
  const a=ally(E.handmaiden),b=ally(E.refugee);a.t=true
  const initial=S.threat
  play(E.host)
  assert(S.team.includes(a)&&S.team.includes(b)&&!a.t&&!S.bin.includes(b))
  assert.equal(S.threat,initial-1)
  S.phase=5;const foe=card(87);S.fight=[foe]
  play(E.voices);assert.equal(attackBlock(foe),'Feigned Voices')
  assert(S.hand.includes(a)&&S.bin.includes(b))
  fresh()
  const start=S.threat
  play(E.counsel);assert.equal(S.threat,start-3);assert.equal(wp(heroes()[0]),4)
  S.deck=[card(E.tree),card(E.refugee)];play(E.runes)
  assert.deepEqual(S.hand.map(x=>x.i),[E.refugee])
  const tracker=ally(E.tracker);tracker.d=1;runStep(soloElves.refresh(tracker));assert.equal(tracker.d,0)
  const h=heroes()[0],food=put(E.lembas,h);h.d=3;h.t=true
  runStep(ability(food));assert(!h.t&&!h.d&&S.bin.includes(food))
  fresh()
  const enemy=card(93),runner=ally(E.runner)
  S.fight=[enemy];assert.equal(attackArmor(enemy,[runner]),0)
  assert.equal(attackArmor(enemy,[runner,heroes()[0]]),def(enemy))
  runStep(attack(enemy,[runner]));assert.equal(enemy.d,atk(runner))
  fresh()
  const haldir=heroes()[2];put(E.bow,haldir)
  S.phase=5;S.stage=[card(93)]
  assert(abilities().includes(haldir));assert.equal(atk(haldir,S.stage[0]),haldir.attack+2)
  runStep(ability(haldir));assert(haldir.t);haldir.t=false;assert(!abilities().includes(haldir))
  S.round++;runStep(engage(S.stage[0]));S.fight=[];S.stage=[card(87)]
  assert(!abilities().includes(haldir))
  const multi=setupRoster({party:[E.elrond,E.haldir,4],build:'auto',sc:0,easy:true,seed:17})
  markSession(multi);init(multi);S.setting=false;S.hand=[];S.phase=1;S.stage=[card(93)];S.fight=[card(93),card(93)]
  const elrond=heroes()[0]
  elrond.r=12;heroes()[2].r=0
  play(E.archer);assert.equal(elrond.r,10);assert.equal(S.stage[0].d,1)
  play(E.rumil);assert.equal(S.fight[0].d,4)
  heroes()[2].r=3
  play(E.pursuing);assert.equal(S.fight[0].d,5);assert.equal(S.fight[1].d,1)
  play(E.hands);assert.equal(S.stage[0].d,1+Math.max(0,atk(heroes()[1])+1-def(S.stage[0])))
  const v=put(E.vilya,elrond);assert(match(elrond,'Spirit'))
  runStep(leave(S.team.find(by(E.rumil)),'discard'))
  const notPlayed=card(E.rumil)
  S.deck=[notPlayed];runStep(ability(v))
  assert(S.team.includes(notPlayed)&&S.fight[0].d===5)
  v.t=elrond.t=false
  const copy=card(E.handmaiden),total=elrond.r
  S.deck=[copy];runStep(ability(v));assert(S.team.includes(copy)&&elrond.t&&v.t);assert.equal(elrond.r,total)
  v.t=elrond.t=false;S.deck=[card(239),card(23)];runStep(ability(v));assert.equal(S.deck.at(-1).i,64)
  v.t=elrond.t=false;S.deck=[card(E.nenya),card(23)];runStep(ability(v));assert.equal(S.deck.at(-1).i,E.nenya)
  v.t=elrond.t=false;S.deck=[card(23)];runStep(ability(v));assert.equal(atk(elrond),elrond.attack+1)
  elrond.d=3;runStep(recover(elrond,1));assert.equal(elrond.d,1)
  console.log('MEC104 · Starter, mixed decks, responses, quest, combat, events and equipment')
  const {init2,piece,use2,ability2,enter2,attach2}=coop.test
  for(const n of [2,3,4]){
    const config={first:0,sc:0,seed:31,easy:true,seats:[ids,trios[6],trios[1],trios[2]].slice(0,n).map(t=>newDuoSeat(t))}
    markSession(config);init2(config);S.setting=false;S.phase=1
    const guard=piece(E.naith,0),enemy=card(93);enemy.ctrl=1;S.fight=[enemy];S.team.push(guard)
    assert(coop.supporters('sentinel',1,enemy).some(x=>x.cards.includes(guard)))
    const shooter=heroes().find(by(E.haldir))
    assert(coop.supporters('ranged',1,enemy).some(x=>x.cards.includes(shooter)))
    const s=S.players[1],t=s.threat,count=s.hand.length
    runStep(ability2(0,heroes().find(by(E.galadriel))),()=>1)
    assert.equal(s.threat,t-1);assert.equal(s.hand.length,count+1)
    const x=piece(E.guide,1)
    runStep(enter2(1,x));assert.equal(wp(x),x.willpower+1);assert(!questReady(x))
    S.phase=5;runStep(attach2(shooter,piece(E.bow,0)));assert.equal(atk(shooter,enemy),shooter.attack+2)
    runStep(ability2(0,shooter));assert.equal(enemy.d,shooter.attack+2-def(enemy))
    const voices=piece(E.voices,0);S.players[0].hand.push(voices)
    runStep(use2(0,voices));assert(attackBlock(enemy,1));assert(!attackBlock(enemy,0))
    console.log(n+'P · Sentinel, Ranged, Galadriel, Celeborn, Feigned Voices')
  }
})
