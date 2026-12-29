const fs = require('node:fs')
const assert = require('node:assert/strict')
const data = {...require('../cards.json'), oath:require('../expansions/oath.json'),
  caves:require('../expansions/caves.json'), paths:require('../expansions/paths.json')}
const read = f => fs.readFileSync(require.resolve('../'+f+'.js'),'utf8')
const src = [
  require('../scripts/engine-source.cjs'),read('forecast'),read('planning')].join('\n')

function test() {
  const t = coop.test
  function run(iter, choose = () => 0) {
    let r = iter.next(), steps = 0
    while (!r.done) {
      const k = choose(r.value)
      assert(++steps < 100 && r.value.opts[k],r.value.title)
      r = iter.next(k)
    }
    return r.value
  }
  const m = (amount,operation) => ({amount,operation,source:'test'})
  assert.equal(engineCore.calculate(2,[m(0.5,'scale'),m(3)]),3)
  assert.equal(engineCore.calculate(2,[m(3,'set'),m(8),m(2,'set'),m(2,'scale')]),2)
  assert.equal(engineCore.calculate(1,[m(-4),m(2)]),0)
  assert.equal(engineCore.outcome('draw',['first','second']),'second')
  assert.equal(engineCore.outcome('draw',['first'],true),undefined)
  const events = []
  run(engineCore.forced([{id:1},{id:2,timing:'when'},{id:3}],function*(a){return a.at(-1)},
    function*(task){events.push(task.id)}))
  assert.deepEqual(events,[2,3,1])
  events.length = 0
  const interrupt = run(engineCore.cancelWindow([2,0,1],function*(p){events.push(p);return p===0},
    function*(p){events.push('replace'+p);return false}))
  assert.equal(interrupt,'cancel')
  assert.deepEqual(events,[2,'replace2',0])
  events.length = 0
  run(engineCore.responses([{p:1,id:1},{p:0,id:2},{p:0,id:3,timing:'when'}],{
    order:()=>[1,0],next:p=>1-p,choose:function*(p,a){return a[0]},
    run:function*(x){events.push(x.id)}
  }))
  assert.deepEqual(events,[3,1,2])

  for (const n of [1,2,3,4]) {
    const cfg={sc:4,d:2,seed:120,first:0,easy:false,detail:false}
    if (n>1) cfg.seats=[2,1,0,3].slice(0,n).map(d=>({ids:trios[d],list:deckList(d)}))
    markSession(cfg)
    n===1 ? init(cfg) : t.init2(cfg)
    S.setting=false
    const own = S.players?.[0] || S
    const hero = S.team[0]
    const piece = i=>n===1?card(i):t.piece(i,0)
    const equip = (host,a)=>run(n===1?attach(host,a):t.attach2(host,a))
    const drawCards = size=>n===1?draw(size):t.draw2(0,size)
    const revealCard = ()=>run(n===1?reveal():t.reveal2())
    for(const p of S.players || [S]) p.hand=[]
    const axe=piece(55),gimli=piece(3)
    S.team.push(gimli)
    gimli.d=2
    const preview=gearProjection({panel:'equip',card:axe},gimli)
    assert.equal(atk(gimli),4)
    equip(gimli,axe)
    assert.equal(atk(gimli),6)
    assert.equal(atk(preview.next),atk(gimli))
    assert.deepEqual(statDetails(gimli,'attack').mods.map(x=>x.amount),[2,2])
    modify(gimli,'x',1,23)
    gimli.b.immune=['player']
    assert(!allows(gimli,'damage','player'))
    assert(allows(axe,'damage','player'))
    assert.equal(atk(gimli),2)
    delete gimli.b.immune
    assert.equal(atk(gimli),7)
    if(n>1){
      engineCore.changeControl(gimli,1)
      assert.equal(axe.ctrl,1);assert.equal(axe.owner,0);assert.equal(gimli.d,2)
    }
    const web=card(79)
    equip(hero,web)
    assert.equal(web.type,'Attachment');assert(trait(web,'Condition'))
    run(n===1?detach(web):t.detach2(web))
    assert.equal(web.type,'Treachery')
    const spider=piece(O.spiders)
    S.fight=[spider]
    const prompt={opts:[{c:hero}],sel:[]}
    combatPrompts.set(prompt,{kind:'defend',enemy:spider,seat:0})
    const expected=forecast12(prompt,hero)
    assert(!hero.t)
    hero.t=true
    assert.equal(expected.power,atk(spider))
    assert.equal(expected.hits,netHits(atk(spider),def(hero)))
    stopAttack(spider,n===1?true:0,48)
    assert(attackBlock(spider,0))
    if(n>1)assert(!attackBlock(spider,1))
    spider.rush=1
    expireBonuses('phase')
    assert(!attackBlock(spider,0));assert.equal(spider.rush,1)
    expireBonuses('round');assert.equal(spider.rush,0)

    const pillar=card(B.pillar)
    S.q=B.chasm;S.stage=[pillar]
    const armor=def(pillar)
    pillar.b.zero=true
    assert.equal(danger(),0);assert.equal(def(pillar),armor);assert(armor>0)
    const boss=card(B.chief)
    S.q=B.keepers;S.progress=7;S.fight=[boss]
    assert(!gandalfTargets().includes(boss));assert.equal(attackHits(boss,20),0)
    assert(!allows(boss,'attach','player'))
    S.progress=8
    assert(gandalfTargets().includes(boss));assert.equal(attackHits(boss,20),16)
    boss.b.noCombat=true
    assert.equal(attackHits(boss,20),0);assert(allows(boss,'damage','player'))

    S.team.find(by(7)).t=true // decline Eleanor's interrupt in the Fog fixture
    S.sc=1;S.q=122;S.stage=[card(102)];S.enc=[card(107),card(102)]
    revealCard();revealCard()
    assert.equal(risk(S.stage[1]),C[102].threat+1)
    expireBonuses('phase');assert.equal(risk(S.stage[1]),C[102].threat)
    const chain=card(112)
    S.enc=[chain];revealCard()
    assert.equal(chain.type,'Attachment')
    S.loc=card(86);drawCards(2);assert.equal(own.iron.length,1)
    S.loc=null;drawCards(2);assert.equal(own.hand.length,0)
    assert.equal(chain.type,'Treachery');assert(S.ed.includes(chain))
    drawCards(2);assert.equal(own.hand.length,2)

    S.sc=3;S.q=O.raid;S.fight=[spider];S.extra=0;hero.r=2
    assert(oathCannotCancel(O.upon));assert(!oathCannotCancel(O.upon,true))
    const counter=piece(62),shadowCard=card(O.upon),ctx={extra:0}
    own.hand=[counter]
    run(n===1?shadow(spider,[hero],shadowCard):t.shadow2(0,spider,[hero],shadowCard,ctx))
    assert(own.bin.includes(counter));assert.equal(hero.r,1)
    assert.equal(n===1?S.extra:ctx.extra,0)
    S.loc=card(O.eaves)
    assert(oathCannotCancel(O.upon,true));assert(oathCannotCancel(83))
    S.loc=null
    // Shadow Key is a forced wound, never Hill Troll combat damage.
    if(n>1){
      t.init2(cfg)
      S.setting=false;S.phase=1 // Wandering Took is played during planning.
      // Resources follow eligible heroes at the current table. A teammate
      // or an ally cannot cover the cost of Wandering Took.
      const target=S.team[0], next=S.team[1], other=coop.ownH(1)[0]
      const took=t.piece(57,0), ally=t.piece(58,0)
      S.players[0].hand=[took]
      S.team.push(ally)
      target.r=1
      other.r=ally.r=4
      assert.match(coop.reason(0,took,true),/belum cukup/)
      assert.match(coop.reason(1,took,true),/ikon bekal/)
      next.r=1
      assert.equal(coop.reason(0,took,true),'')
      run(t.use2(0,took))
      assert(S.team.includes(took))
      assert.deepEqual([target.r,next.r,other.r,ally.r],[0,0,4,4])
      run(t.attach2(target,card(117)))
      beginRound12(6)
      run(t.refresh2())
      assert.equal(target.d,1)
      const wound=roundBooks12.get(S)[0].events.find(x=>x.type==='wound')
      assert.equal(wound.source,C[117].name)
      assert.equal(wound.p,0)
      assert(!S.scar)
      assert.throws(()=>engineCore.controllerOf(card(117)),/pengendali/)
      assert.throws(()=>engineCore.ownerOf(card(117)),/pemilik/)
      S.sc=3
      S.loc=card(O.eaves)
    }
    markSession(cfg,{rules:14})
    assert(oathCannotCancel(O.upon,true))
    assert.equal(def(pillar),0)
  }
  console.log('v1.3.6 · Shadow Key source, modifiers, previews, control, duration, interrupts and replacement effects passed (1–4P)')
}
new Function('data','assert','app',src+'\n('+test.toString()+')()')(data,assert,{addEventListener(){}})
