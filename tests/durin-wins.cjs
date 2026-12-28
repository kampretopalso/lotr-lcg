const assert = require('node:assert/strict')
const source = require('../scripts/engine-source.cjs')
const routes = require('./durin-wins.json')
const data = {...require('../cards.json')}
for (const key of ['catalog', 'oath', 'caves', 'paths']) data[key] = require('../expansions/' + key + '.json')

// Each route records a shuffle seed and indexes of choices offered by the game.
// E/S = easy/standard, then scenario index and number of players.
function replay() {
  let decisions = 0
  for (const [tag, {seed, partners, custom, round, seq}] of Object.entries(routes)) {
    assert.match(tag, /^[ES][0-4][1-4]$/)
    const sc = Number(tag[1]), easy = tag[0] === 'E'
    const options = {sc, easy, seed, detail:false}
    const cfg = partners.length ? {...options, first:0, seats:[trios[6], ...partners].map((ids,p) => {
      const deck = custom?.[p-1]
      const list = deck || buildDeck(ids, sc)
      assert(deckStatus(ids,list).ready,tag)
      return {ids, list, auto:!deck, support:true, name:deck?'Bantuan':'Otomatis'}
    })}
      : setupRoster({...options, party:trios[6], build:'preset'})
    assert.equal(new Set([...trios[6], ...partners.flat()]).size, Number(tag[2])*3, tag)
    assert.deepEqual(cfg.seats?.[0].list ?? cfg.list, deckList(6), tag)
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
  assert.equal(Object.keys(routes).length, 40)
  console.log('Dwarves of Durin · 40 wins ·', decisions, 'choices')
}
new Function('data', 'assert', 'routes', source + '\n;(' + replay.toString() + ')()')(data, assert, routes)
