const assert = require('node:assert/strict')
const source = require('../scripts/engine-source.cjs')
const durin = require('./durin-wins.json')
const lorien = require('./lorien-wins.json')
const data = {...require('../cards.json')}
for (const key of ['catalog', 'oath', 'caves', 'paths']) data[key] = require('../expansions/' + key + '.json')

// Each route records a shuffle seed and indexes of choices offered by the game.
// E/S = easy/standard, then scenario index and number of players.
function replay(deck,routes) {
  let decisions = 0, restores = 0
  // Indexes in the original E01 recordings, counted from zero. Also restore
  // the exact pending choice mid-game on every other winning route.
  const checks=deck===6 ? [4,14,28] : [45,217,223]
  function effect(index,a,b){
    const unit=(view,id)=>view.team.find(c=>c.i===id)
    if(deck===6){
      if(index===4) assert(!unit(a,D.miner)&&unit(b,D.miner))
      if(index===14) {
        assert.equal(unit(b,D.bifur).resources,unit(a,D.bifur).resources+1)
        assert.equal(unit(b,D.dain).resources,unit(a,D.dain).resources-1)
      }
      if(index===28){
        assert(unit(a,D.dain).exhausted&&!unit(b,D.dain).exhausted)
        assert(!unit(b,D.dain).attachments.some(c=>c.i===D.cram))
      }
    }else{
      if(index===45){ // Decline The Tree People. The ally stays on the table.
        assert.equal(a.decision.title,'The Tree People')
        assert.deepEqual(b.hand.map(h=>h.u),a.hand.map(h=>h.u))
        assert.deepEqual(b.team,a.team)
      }
      if(index===217) {
        assert.equal(a.team.length-b.team.length,4)
        for(const c of a.team.filter(c=>c.type==='Ally'))assert(b.hand.some(h=>h.u===c.u))
      }
      if(index===223)assert.equal(b.team.filter(c=>c.type==='Ally').length,4)
    }
  }
  for (const [tag, {seed, partners, custom, round, seq}] of Object.entries(routes)) {
    assert.match(tag, /^[ES][0-4][1-4]$/)
    const sc = Number(tag[1]), easy = tag[0] === 'E'
    const options = {sc, easy, seed, detail:false}
    const cfg = partners.length ? {...options, first:0, seats:[trios[deck], ...partners].map((ids,p) => {
      const deck = custom?.[p-1]
      const list = deck || buildDeck(ids, sc)
      assert(deckStatus(ids,list).ready,tag)
      return {ids, list, auto:!deck, support:true, name:deck?'Bantuan':'Otomatis'}
    })}
      : setupRoster({...options, party:trios[deck], build:'preset'})
    assert.equal(new Set([...trios[deck], ...partners.flat()]).size, Number(tag[2])*3, tag)
    assert.deepEqual(cfg.seats?.[0].list ?? cfg.list, deckList(deck), tag)
    const session = openSession(cfg)
    const view=g=>g.viewFor(g.viewFor(null).active)
    const points=tag==='E01'?checks:[Math.floor(seq.length/2)]
    for (const [i,k] of seq.entries()) {
      const before=view(session)
      assert(before.decision?.options[k], tag + ' choice ' + i)
      session.respond(before.active,k)
      if(!points.includes(i))continue
      const resumed=openSession(cfg,{rules:16,hist:seq.slice(0,i)})
      assert.deepEqual(view(resumed),before)
      resumed.respond(before.active,k)
      const after=view(session)
      assert.deepEqual(view(resumed),after)
      if(tag==='E01')effect(i,before,after)
      restores++
    }
    const result = session.viewFor(null)
    assert.equal(result.end?.win, true, tag)
    assert.equal(result.round, round, tag)
    assert.equal(result.players.length, Number(tag[2]), tag)
    assert(result.players.every(p => !p.out), tag)
    decisions += seq.length
  }
  assert.equal(restores,Object.keys(routes).length+checks.length-1)
  console.log(decks[deck], Object.keys(routes).length, 'wins ·', decisions, 'choices ·', restores, 'restores')
}
assert.equal(Object.keys(durin).length,40)
assert.equal(Object.keys(lorien).length,19)
for(const sc of '01234')assert(Object.keys(lorien).some(tag=>tag[1]===sc))
for(const mode of 'ES')for(const n of '1234')assert(lorien[mode+'0'+n])
new Function('data','assert','durin','lorien',source+'\n;'+replay.toString()+';replay(6,durin);replay(7,lorien)')(data,assert,durin,lorien)
