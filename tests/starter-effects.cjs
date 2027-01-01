// Small positions exercise both sides of a trigger. The recorded games in
// durin-wins.cjs then exercise the same effects through player decisions.
const assert = require('node:assert/strict')
const data = {...require('../cards.json')}
for (const k of ['catalog','oath','caves','paths']) data[k]=require('../expansions/'+k+'.json')

function test(){
  const {init2,piece,ability2,abilities2,enter2,leave2}=coop.test
  const pack=data.catalog.find(x=>x.code==='MEC103')
  const runtime=C.slice(0,190)
  assert.throws(()=>cardModules.loadStarters(runtime,[{...pack,cards:pack.cards.slice(1)}]),/lengkap/)
  const bad=structuredClone(pack)
  bad.cards[1].printId=bad.cards[0].printId
  assert.throws(()=>cardModules.loadStarters(runtime,[bad]),/Urutan/)
  assert.equal(runtime.length,190)
  assert.deepEqual(starterPool.active.map(x=>x.code),['MEC103','MEC104'])
  assert.equal(starterPool.available(D.dain,{}),false)
  assert.equal(starterPool.available(D.dain,{},true),true)
  assert.equal(starterPool.available(E.elrond,{},true),false)

  // Recorded solo decisions. Equip Dáin with Legacy, leave Forest Spider
  // undefended, and give Bifur the damage. No deck or board edits.
  const solo=setupRoster({party:[D.dain,D.nori,D.bifur],build:'custom',sc:0,easy:true,seed:10,
    list:deckList(0).concat(D.legacy,D.legacy,72)})
  const opening=[0,1,0,0,0,0,0,0,0,0,3,0,2]
  for(const rules of [15,16]){
    const game=openSession(solo,{rules,hist:opening})
    const before=game.viewFor(0)
    assert.equal(before.decision.title,'Brok Ironfist')
    game.respond(0,0)
    const hist=[...opening,0]
    if(rules===15){
      assert.deepEqual(game.viewFor(0).decision.options.map(o=>o.label),['Nori','Legacy of Durin','Lewati semua'])
      game.respond(0,0);game.respond(0,0);hist.push(0,0)
    }
    const after=game.viewFor(0)
    assert(after.team.some(by(18)))
    assert.equal(after.decision.title,'Pilih musuh')
    assert.equal(after.players[0].threat,before.players[0].threat-Number(rules===15))
    assert.equal(after.hand.length,before.hand.length-Number(rules===16))
    assert.deepEqual(openSession(solo,{rules,hist}).viewFor(0),after)
  }
  console.log('Brok Ironfist · original rule 15 recording and corrected rule 16 replay passed')

  for(const n of [1,2,3,4]){
    const p=n-1, ids=[D.bifur,D.nori,E.elrond], base={sc:0,seed:1234,easy:false}
    const cfg=p?{...base,first:0,seats:[...trios.slice(0,p),ids].map(ids=>({ids,list:buildDeck(ids,0)}))}
      :setupRoster({...base,party:ids,build:'auto'})
    markSession(cfg)
    if(p)init2(cfg);else init(cfg)
    S.setting=false;S.phase=1
    for(const seat of S.players??[S])seat.hand=[]
    const s=p?S.players[p]:S
    const make=(i,seat=p)=>p?piece(i,seat):card(i)
    const choices=()=>p?abilities2(p):abilities()
    const action=c=>p?ability2(p,c):ability(c)
    const depart=(x,why)=>p?leave2(x,why):leave(x,why)
    const join=(x,played)=>{
      const from=played?s.hand:p&&x.owner!==p?S.players[x.owner].bin:s.deck
      from.push(x)
      return p?enter2(p,take(from,x),played?'play':'effect'):enter(x,from,played?'play':'effect')
    }
    function run(gen,choose=()=>0){
      let r=gen.next(),steps=0
      const prompts=[]
      while(!r.done){
        const q=r.value,k=choose(q)
        assert.equal(q.p??0,p,q.title)
        prompts.push(q.title)
        assert(q.opts[k]&&++steps<=20,q.title)
        r=gen.next(k)
      }
      return prompts
    }

    // Only the acting seat may donate, and the recipient cannot pay itself.
    const bifur=heroes().find(by(D.bifur)),nori=heroes().find(by(D.nori)),elrond=heroes().find(by(E.elrond))
    for(const h of heroes())h.r=(h.ctrl??0)===p?0:3
    bifur.r=1
    assert(!choices().includes(bifur))
    assert.throws(()=>changeResources(nori,-1),/bekal/)
    assert.equal(nori.r,0)
    nori.r=2
    assert(choices().includes(bifur))
    run(action(bifur))
    assert.deepEqual([bifur.r,nori.r],[2,1])
    assert(!choices().includes(bifur))
    if(p)assert(!abilities2(0).includes(bifur))

    // Nori reacts to a Dwarf played from hand, not a free entry from the deck.
    const threat=s.threat
    assert.deepEqual(run(join(make(D.miner),false)),[])
    assert.equal(s.threat,threat)
    assert.deepEqual(run(join(make(D.miner),true)),['Nori'])
    assert.equal(s.threat,threat-1)
    const guard=make(E.naith)
    run(join(guard,true))
    assert.equal(s.threat,threat-1)

    // Both packs use the same ready and heal actions. Elrond may respond
    // once to a heal by Magic Ring, never to his own additional heal.
    const ring=make(D.ring)
    elrond.a.push(ring)
    elrond.d=3
    const trace=run(action(ring),q=>q.title===ring.name?1:0)
    assert.equal(trace.filter(t=>t===elrond.name).length,1)
    assert.equal(elrond.d,1)
    assert(!choices().includes(ring))
    for(const id of [E.lembas,D.cram]){
      const a=make(id)
      elrond.a.push(a)
      if(id===E.lembas)assert(choices().includes(a))
      elrond.d=0
      assert(!choices().includes(a))
      elrond.t=true
      assert(choices().includes(a))
      run(action(a))
      assert(!elrond.t&&s.bin.includes(a)&&!elrond.a.includes(a))
    }

    // Departures belong to the former controller's response window. Only
    // destruction pays the Horn. Cards and gear go to their actual owners.
    bifur.a.push(make(56))
    const owner=p?S.players[0]:S
    for(const why of ['return','discard','shuffle','dead']){
      const x=make(E.archer,0),gear=make(E.bow)
      run(join(x,false))
      assert((p?coop.targets(p,gear):targets(gear)).includes(x))
      x.a.push(gear);x.t=true;x.guideRound=S.round;guard.t=true
      const before=bifur.r
      const prompts=run(depart(x,why==='return'&&p?'hand':why))
      assert(prompts.includes(guard.name)&&!guard.t)
      assert.equal(bifur.r,before+Number(why==='dead'))
      const zone=why==='return'?owner.hand:why==='shuffle'?owner.deck:owner.bin
      assert(zone.includes(x)&&s.bin.includes(gear))
      assert(!x.t&&!x.a.length&&x.guideRound===undefined)
      if(p)assert.equal(x.ctrl,0)
      assert.deepEqual(run(depart(x,'dead')),[])
      assert.equal(zone.filter(y=>y===x).length,1)
    }
    guard.t=true
    run(depart(S.team.find(by(D.miner)),'discard'))
    assert(guard.t)
    // Brok enters from hand as a response. It is not a play, so neither
    // Nori nor Legacy of Durin triggers. Earlier solo journals kept both.
    bifur.a=[]
    const legacy=make(D.legacy),brok=make(18)
    nori.a.push(legacy);s.hand.push(brok)
    const oldThreat=s.threat
    run(depart(bifur,'dead'))
    assert(S.team.includes(brok))
    assert.equal(s.threat,oldThreat,'Nori must not trigger on Brok entering by response')
    assert(!legacy.t)
    run(join(make(D.miner),true))
    assert(legacy.t)
    assert.equal(s.threat,oldThreat-1)
    console.log(n+'P · transfer, entry, recovery, departure and ownership passed')
  }
}
new Function('data','assert',require('../scripts/engine-source.cjs')+'\n;('+test.toString()+')()')(data,assert)
