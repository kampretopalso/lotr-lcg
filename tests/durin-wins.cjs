const assert = require('node:assert/strict')
const source = require('../scripts/engine-source.cjs')
const durin = require('./durin-wins.json')
const lorien = require('./lorien-wins.json')
const data = {...require('../cards.json')}
for (const key of ['catalog', 'oath', 'caves', 'paths']) data[key] = require('../expansions/' + key + '.json')

// Each route records a shuffle seed and indexes of choices offered by the game.
// E/S = easy/standard, then scenario index and number of players.
function replay(deck,routes) {
  let decisions = 0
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
    for (const [i, k] of seq.entries()) {
      const {active} = session.viewFor(null)
      assert(session.viewFor(active).decision?.options[k], tag + ' choice ' + i)
      session.respond(active, k)
    }
    const result = session.viewFor(null)
    assert.equal(result.end?.win, true, tag)
    assert.equal(result.round, round, tag)
    assert.equal(result.players.length, Number(tag[2]), tag)
    assert(result.players.every(p => !p.out), tag)
    decisions += seq.length
  }
  console.log(decks[deck], Object.keys(routes).length, 'wins ·', decisions, 'choices')
}
assert.equal(Object.keys(durin).length,40)
assert.equal(Object.keys(lorien).length,19)
for(const sc of '01234')assert(Object.keys(lorien).some(tag=>tag[1]===sc))
for(const mode of 'ES')for(const n of '1234')assert(lorien[mode+'0'+n])
new Function('data','assert','durin','lorien',source+'\n;'+replay.toString()+';replay(6,durin);replay(7,lorien)')(data,assert,durin,lorien)
