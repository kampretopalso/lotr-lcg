const assert = require('node:assert/strict')
const data = {...require('../cards.json'), oath:require('../expansions/oath.json'),
  caves:require('../expansions/caves.json'), paths:require('../expansions/paths.json')}
const {C, soloCards, teamCards, engineCore, pool132, oathReprints} =
  new Function('data', require('../scripts/engine-source.cjs') +
    '\nreturn {C,soloCards,teamCards,engineCore,pool132,oathReprints}')(data)

// A printed translation can flag missing coverage, but never drives gameplay.
for (const [i,c] of C.entries()) {
  const id = oathReprints[i] ?? i
  for (const hooks of [soloCards, teamCards]) {
    if (c.shadow_summary) assert(hooks.shadow.has(id), c.name)
    if (/Saat dibuka/i.test(c.effect_summary) && !['Quest','Hero','Event'].includes(c.type))
      assert(hooks.reveal.has(id), c.name)
    if (c.type === 'Event' && !/Respons/i.test(c.effect_summary)) assert(hooks.play.has(id), c.name)
    if (/^Aksi/.test(c.effect_summary) && c.type !== 'Event' && (hooks === teamCards || id !== 57))
      assert(hooks.action.has(id), c.name)
  }
}
for (const [key, count] of Object.entries({enter:6,play:26,reveal:26,action:23,shadow:33})) {
  const ids = soloCards[key].ids
  assert.equal(ids.length,count,key)
  // Wandering Took can only change hands between players.
  const team = key === 'action' ? [...ids,57].sort((a,b)=>a-b) : ids
  assert.deepEqual(teamCards[key].ids,team,key)
  for (const id of team) assert(C[id] && !(id in oathReprints), key + ' #' + id)
}
const {cardHooks,changeControl,playerOrder} = engineCore
const resolve = function* (_,context) { yield context }
assert.throws(()=>cardHooks('play',[[[1],resolve],[[1],resolve]]),/Registrasi/)
assert.throws(()=>cardHooks('enter',[[[-1],resolve]]),/Registrasi/)
assert.throws(()=>cardHooks('enter',[[[],resolve]]),/tidak lengkap/)
for (const key of ['play','action']) assert.throws(()=>soloCards[key].run(-1),/belum diterapkan/)
for (const key of ['shadow','enter','reveal']) assert.deepEqual([...soloCards[key].run(-1)],[])
assert.deepEqual([...cardHooks('play',[[[2,3],resolve]]).run(3,{},42)],[42])

const unique = {name:"King's Gift",unique:true}
const host = {name:'Aragorn',a:[{name:'King’s  Gift',a:[]}]}
assert.equal(pool132.canEnter(unique,[host]),false)
changeControl(host,2)
assert.equal(host.a[0].ctrl,2)
assert.equal(pool132.canEnter(unique,[host]),false)
assert.equal(pool132.canEnter({...unique,unique:false},[host]),true)
host.a.pop()
assert.equal(pool132.canEnter(unique,[host]),true)
assert.equal(pool132.canEnter({name:'Aragorn',unique:true},[host]),false)

for (let n=2;n<=4;n++) for (let mask=0;mask<2**n;mask++) {
  const players = Array.from({length:n},(_,i)=>({out:!!(mask & (1<<i))}))
  const seats = players.map((_,i)=>i)
  for (let pivot=0;pivot<=n;pivot++) {
    const expected = seats.slice(pivot).concat(seats.slice(0,pivot)).filter(i=>!players[i].out)
    assert.deepEqual(playerOrder(players,pivot),expected)
  }
}
console.log('Card modules · 114 solo / 115 team registrations, reprints, control, seat rotation OK')
