const assert = require('node:assert/strict')
const source = require('../scripts/engine-source.cjs')
const data = {...require('../cards.json')}
for (const key of ['catalog','oath','caves','paths']) data[key]=require('../expansions/'+key+'.json')

function test(){
  const {init2,piece,use2,leave2}=coop.test
  function finish(gen,answer=()=>0){
    let r=gen.next(),steps=0
    while(!r.done){
      const k=answer(r.value)
      assert(++steps<40 && r.value.opts[k],r.value.title)
      r=gen.next(k)
    }
    return r.value
  }
  // Compare equivalent boards. The other seat has left and cannot contribute
  // resources, targets or player choices. Live teammates are tested below.
  const ids=[...new Set([...availableCards,132,M.waste,M.ranger])]
  function decisions(team){
    const roster=[trios[7],trios[4]]
    const cfg=team?{sc:0,first:0,seed:19,seats:roster.map(ids=>({ids,list:buildDeck(ids,0)}))}:
      setupRoster({sc:0,seed:19,party:trios[7],build:'preset'})
    markSession(cfg)
    team?init2(cfg):init(cfg)
    if(team){S.players[1].out=true;S.team=coop.ownH(0)}
    const make=i=>team?piece(i,0):card(i),s=team?coop.seat(0):S
    S.setting=false;S.stage=[card(87),card(90)];S.fight=[make(93)]
    S.team.push(make(E.guide));S.team.at(-1).t=true
    heroes()[0].d=1;heroes()[0].a.push(make(M.tactics))
    for(const h of heroes())h.r=6
    s.deck=[make(12)];s.bin=[make(15),make(67)];s.dead=[make(2)]
    s.hand=ids.map(make)
    const rows=[]
    for(const phase of [1,2,5]){
      S.phase=phase
      for(const c of s.hand){
        const plan=inspectPlay(c,team?0:null,phase===1)
        rows.push([phase,c.i,plan.reason,plan.targets?.map(t=>t.i),plan.players,plan.q.cost])
      }
    }
    return rows
  }
  const solo=decisions(false),coopOnly=decisions(true)
  assert.equal(coopOnly.length,solo.length)
  solo.forEach((row,i)=>assert.deepEqual(coopOnly[i],row,C[row[1]].name+' · phase '+row[0]))
  console.log(ids.length+' cards · '+solo.length+' solo/co-op comparisons passed')
  for(const n of [1,2,3,4]){
    const team=n>1,p=team?n-1:null
    const roster=[trios[5],trios[6],trios[7]].slice(0,n-1).concat([trios[4]])
    const cfg=team?{sc:0,first:p,easy:true,seed:19,seats:roster.map(ids=>({ids,list:buildDeck(ids,0)}))}:
      setupRoster({sc:0,seed:19,party:trios[4],build:'preset',easy:true})
    markSession(cfg)
    team?init2(cfg):init(cfg)
    S.setting=false;S.phase=1;S.stage=[]
    const s=team?coop.seat(p):S,other=team?coop.seat(0):s
    const make=(i,j=p)=>team?piece(i,j):card(i)
    const own=team?coop.ownH(p):heroes()
    const recipient=team?coop.ownH(0)[0]:own[2]
    const plan=(c,planning=true)=>inspectPlay(c,p,planning)
    const play=c=>team?use2(p,c):use(c)
    const hand=i=>{const c=make(i);s.hand.push(c);return c}
    for(const h of heroes())h.r=6
    s.hand=[];s.bin=[]
    const ally=hand(15),sneak=hand(24),stone=hand(20)
    assert.equal(plan(ally).reason,'')
    assert(plan(ally,false).reason)
    S.phase=2
    assert(plan(ally).reason)
    finish(play(ally))
    assert(s.hand.includes(ally)&&!S.team.includes(ally))
    assert.equal(plan(sneak).reason,'')
    assert.match(plan(make(239)).reason,/respons/)
    S.phase=1;S.q=125;S.allyPlayed=true
    assert.match(plan(ally).reason,/satu sekutu/)
    if(team)other.hand.push(make(15,0))
    assert.deepEqual(plan(sneak).targets,[ally])
    finish(play(sneak));assert(S.team.includes(ally))
    S.q=118;S.allyPlayed=false
    const before=JSON.stringify([s.hand,s.deck,S.team])
    const preview=plan(stone)
    assert.deepEqual(preview.targets,heroes())
    finish(play(stone),prompt=>{
      assert.deepEqual(prompt.opts.map(o=>o.c).filter(Boolean),preview.targets)
      return prompt.opts.length-1
    })
    assert.equal(JSON.stringify([s.hand,s.deck,S.team]),before)
    // A ready hero controlled by the payer can ready a teammate.
    recipient.t=true
    const cause=hand(22)
    assert.deepEqual(plan(cause).targets,own.filter(h=>!h.t))
    finish(play(cause));assert(own[0].t&&!recipient.t)
    const steward=hand(19)
    finish(play(steward),prompt=>prompt.mode==='target'?prompt.opts.findIndex(o=>o.c===recipient):0)
    assert(recipient.a.includes(steward))
    assert.match(plan(make(19)).reason,/unik/)
    if(team)assert.deepEqual([steward.owner,steward.ctrl],[p,0])

    // Stand and Fight may use any active discard. Dwarven Tomb is personal.
    const guest=make(15,0),spirit=make(67,0)
    other.bin.push(guest,spirit)
    const stand=hand(65)
    assert.deepEqual(plan(stand).targets,[guest])
    assert.deepEqual(plan(make(67)).targets,team?[]:[spirit])
    finish(play(stand))
    assert(S.team.includes(guest)&&!other.bin.includes(guest))
    if(team){
      assert.deepEqual([guest.owner,guest.ctrl],[0,p])
      finish(leave2(guest,'hand'));assert(other.hand.includes(guest))
    }
    // Fortune or Fate cannot reintroduce a unique hero while the ally is in play.
    const hero=make(2,0),gloin=make(D.gloin)
    other.dead.push(hero);S.team.push(gloin)
    assert.deepEqual(plan(make(68)).targets,[])
    S.team.pop()
    assert.deepEqual(plan(make(68)).targets,[hero])
    // Only the attacked player's enemies and the payer's own Ranged
    // character satisfy the two different requirements of Rain of Arrows.
    const shooter=make(44),enemy=card(87)
    if(team)enemy.ctrl=0
    S.fight=[enemy];S.team.push(shooter)
    const rain=hand(47)
    own[1].a.push(make(M.tactics))
    assert.equal(plan(rain).reason,'')
    assert.deepEqual(plan(rain).targets,[shooter])
    assert.deepEqual(plan(rain).players,[0])
    shooter.t=true;assert.deepEqual(plan(rain).targets,[])
    shooter.t=false;finish(play(rain));assert(shooter.t&&enemy.d===1)
    // The only deck left belongs to the recipient. Exclude eliminated seats.
    const search=hand(40)
    own[1].a.push(make(M.lore))
    for(const seat of S.players||[S])seat.deck=[]
    assert(plan(search).reason)
    other.deck=[make(12,0)]
    if(team){
      other.out=true;assert.deepEqual(plan(search).players,[])
      other.out=false
    }
    assert.deepEqual(plan(search).players,[0])
    assert.equal(plan(search).reason,'')
    const count=other.hand.length
    finish(play(search))
    assert.equal(other.hand.length,count+Number(team))
    assert(other.hand.some(by(12))&&!s.hand.includes(search))
    assert.equal(other.deck.length,0)
    console.log(n+'P · play restrictions, targets, recipients, ownership and cancellation passed')
  }
}
new Function('data','assert',source+'\n('+test.toString()+')()')(data,assert)
