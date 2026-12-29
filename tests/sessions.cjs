const assert = require('node:assert/strict')
const source = require('../scripts/engine-source.cjs')
const routes = [1, 2, 3, 4].map(n => require('../routes' + n + '.json')[0])

function test() {
  const configs = routes.map(({config, seed}) => config || setupRoster({
    party:trios[4], build:'preset', sc:0, easy:true, seed, explain:true,
    camp:freshCamp(trios[4], 'solo-test')
  }))
  const replica = cfg => openSession(cfg, {rules:11})
  const snapshots = configs.map((cfg, i) => {
    const game = replica(cfg)
    const result = routes[i].seq.map(index => {
      const locked = game.viewFor(null)
      assert.equal(locked.decision, null)
      assert.deepEqual(locked.hand, [])
      const {active} = locked
      const view = game.viewFor(active)
      assert(view.decision.options[index])
      assert.equal(view.hand.length, view.players[active].handCount)
      game.respond(active, index)
      return view
    })
    assert.equal(game.viewFor(null).end.win, true)
    return result
  })

  // Keep an unrelated game on screen, including its active scene listener.
  const foreground = coop.game({...configs[3],first:3})
  assert.equal(foreground.next().value.p, 3)
  const board = S, original = JSON.stringify(board)
  let effects = 0
  const listener = sceneListener = () => effects++
  const games = configs.map(replica)
  const current = openSession(configs[3])
  const start = current.viewFor(0)
  assert.throws(() => current.viewFor(4), RangeError)
  assert.throws(() => current.respond(1, 0), /giliran/)
  for (const index of [-1, 0.5, '1', 999, undefined]) assert.throws(() => current.respond(0, index))
  assert.deepEqual(current.viewFor(0), start)
  start.hand.pop()
  start.team[0].damage = 99
  start.decision.options.length = 0
  assert.equal(current.viewFor(0).hand.length, 6)
  assert.equal(current.viewFor(0).team[0].damage, 0)
  assert(current.viewFor(0).decision.options.length)
  assert.throws(() => openSession({...configs[3],first:9}))
  assert.equal(S,board)
  assert.equal(sceneListener,listener)

  // Restore on both sides of a real hand play without touching the live board.
  for (const [i, cfg] of configs.entries()) {
    const seq = routes[i].seq
    const at = snapshots[i].findIndex((v, j) => v.hand.some(c => c.option === seq[j]))
    assert(at >= 0)
    const before = snapshots[i][at], after = snapshots[i][at + 1]
    const file = {rules:11, hist:seq.slice(0, at), round:before.round, phase:before.phase, win:null}
    const restored = openSession(cfg, file)
    assert.deepEqual(restored.viewFor(before.active), before)
    const card = before.hand.find(c => c.option === seq[at])
    assert.equal(restored.detailFor(null, card.u), null)
    if (i) assert.equal(restored.detailFor((before.active+1)%(i+1), card.u), null)
    const info = restored.detailFor(before.active, card.u)
    assert(info && !info.reason && !('pool' in info.q) && !('eligible' in info.q))
    const expected = structuredClone(info)
    info.q.rows.length = 0
    info.q.card.i = -1
    assert.deepEqual(restored.detailFor(before.active, card.u), expected)
    assert.throws(() => openSession(cfg, {...file, round:9999}), /Ronde/)
    assert.throws(() => openSession(cfg, {...file, hist:[...file.hist,-1]}), /Pilihan ke-/)
    restored.respond(before.active, seq[at])
    assert.deepEqual(restored.viewFor(after.active), after)
    const second = openSession(cfg, {rules:11, hist:seq.slice(0, at+1)})
    assert.deepEqual(second.viewFor(after.active), after)
    assert.equal(S,board)
  }

  let steps = 0, shadows = 0
  for(let j = 0; j < Math.max(...snapshots.map(a => a.length)); j++) {
    for (const [i, session] of games.entries()) {
      const expected = snapshots[i][j]
      if (!expected) continue
      const {active} = expected
      assert.deepEqual(session.viewFor(active), expected)
      for (let seat=0;seat<=i;seat++) {
        if (seat === active) continue
        const waiting = session.viewFor(seat)
        assert.equal(waiting.decision, null)
        assert.deepEqual(waiting.hand, [])
      }
      for (const card of expected.enemies) {
        shadows += card.shadows
        assert(!('sh' in card))
      }
      for (const option of expected.decision.options) assert.deepEqual(Object.keys(option), ['label','sub'])
      assert.equal(session.respond(active,routes[i].seq[j]), undefined)
      assert.equal(S, board)
      steps++
    }
  }
  assert(shadows > 0)
  for (const game of games) {
    assert.equal(game.viewFor(null).end.win,true)
    assert.throws(() => game.respond(0,0))
  }
  assert.equal(JSON.stringify(board),original)
  assert.equal(effects,0)
  assert.equal(sceneListener,listener)
  sceneListener = null
  assert.equal(foreground.respond(3,0).value.p,0)

  // The trusted compatibility iterators must also rebind the right table.
  const solo = game(configs[0])
  solo.next()
  const other = S
  foreground.respond(0,0)
  assert.equal(S,board)
  solo.respond(0,routes[0].seq[0])
  assert.equal(S,other)
  console.log('4 interleaved wins,', steps, 'choices, seat privacy and independent foreground passed')
}
new Function('data','routes','assert',source + '\n(' + test.toString() + ')()')(
  require('../cards.json'), routes, assert)
