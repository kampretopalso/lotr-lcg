// Real declarations, resolutions and scene events with no browser or media.
const assert=require('node:assert/strict')
const source=require('../scripts/engine-source.cjs')
const data={...require('../cards.json')}
for(const key of ['catalog','oath','caves','paths'])data[key]=require('../expansions/'+key+'.json')

function test(){
  const t=coop.test
  function resolve(gen,choose=()=>0){
    let step=gen.next(),limit=100
    while(!step.done){
      const prompt=step.value,k=choose(prompt)
      assert(--limit>0&&prompt.opts[k],prompt.title+' · '+k)
      step=gen.next(k)
    }
  }
  for(const n of [1,2,3,4]){
    const team=n>1
    const make=(i,p=0)=>team?t.piece(i,p):card(i)
    const scenes=[]
    sceneListener=x=>{if(['strike','defend'].includes(x.kind))scenes.push(x)}
    function reset(){
      const cfg={sc:0,seed:13,easy:false,d:6,first:0,detail:false}
      if(team)cfg.seats=[6,1,0,7].slice(0,n).map(d=>({ids:trios[d],list:deckList(d)}))
      markSession(cfg);team?t.init2(cfg):init(cfg)
      S.phase=5;S.setting=false;S.stage=[];S.enc=[];S.ed=[]
      for(const p of S.players||[S])p.hand=[]
      scenes.length=0
    }
    function checkScene(f){
      const event=scenes.at(-1)
      assert(event)
      assert.deepEqual([event.power,event.armor,event.amount],[f.power,f.armor,f.hits])
    }
    // No encounter cards in this fixture. Compare pre-commit, confirmation,
    // and the real location, stage and threat changes after passing.
    for(const fail of [false,true]){
      reset();S.phase=2
      const dwarf=heroes().find(by(D.dain)),ori=heroes().find(by(D.ori))
      const picked=[dwarf,ori]
      const loc=card(90);loc.p=loc.quest_points-1;S.loc=loc
      if(fail)S.bonus=7
      const initial=questForecast(picked,true)
      assert.equal(initial.force,dwarf.willpower+ori.willpower)
      assert.equal(initial.reveal,n)
      assert(!dwarf.t&&!ori.t)
      let confirmed=false
      resolve(team?t.quest2():quest(),prompt=>{
        const panel=planPrompts.get(prompt)?.panel
        if(panel==='quest'){
          const k=prompt.opts.findIndex(o=>picked.includes(o.c)&&!prompt.sel.includes(o.c))
          if(k>=0)return k
        }
        if(panel==='result'){
          const final=questForecast([],false)
          assert.deepEqual([final.force,final.delta,final.loc,final.stage],[initial.force,initial.delta,initial.loc,initial.stage])
          confirmed=true
        }
        return 0
      })
      assert(confirmed&&dwarf.t&&ori.t)
      assert.equal(S.progress,initial.stage)
      assert.equal(S.loc,fail?loc:null)
      for(const row of initial.threats)assert.equal((team?coop.seat(row.p):S).threat,row.after)
    }
    reset()
    S.sc=4;S.q=B.dark;S.stage=[card(B.mine)];S.cave={placed:3,round:S.round}
    const q=questForecast(heroes(),true)
    assert.equal(q.stage,1)
    resolve(team?t.progress2(q.delta):progress(q.delta))
    assert.equal(S.progress,q.stage)
    S.cave.lost=true;assert.equal(questForecast(heroes(),true).stage,0)

    // Solo Runner ignores armor. Joining changes that rule. Dáin loses
    // his aura as soon as he attacks, including for other players' Dwarves.
    for(const which of ['runner','joint','dain','immune']){
      reset()
      const e=make(93),runner=make(E.runner),helper=make(44,team?1:0)
      S.fight=[e];S.team.push(runner,helper)
      const a=which==='dain'?heroes().find(by(D.dain)):runner
      const b=which==='dain'?heroes().find(by(D.ori)):helper
      const group=which==='joint'||which==='dain'?[a,b]:[a]
      if(which==='immune')e.b.noCombat=true
      const f=combatForecast({kind:team?'ranged':'attack',enemy:e,members:[a]},group.slice(1),null)
      if(which==='runner')assert.equal(f.armor,0)
      if(which==='joint')assert.equal(f.armor,def(e))
      if(which==='dain')assert.equal(f.power,a.attack+b.attack)
      if(which==='immune')assert.equal(f.hits,0)
      assert(!a.t)
      resolve(team?t.attack2(e,group):attack(e,group))
      assert.equal(e.d,f.hits);assert.equal(life(e),f.after);checkScene(f)
    }

    for(const shadow of [null,80,97]){
      reset()
      const e=make(O.spiders),guard=heroes().find(by(D.bifur))
      S.fight=[e];guard.a.push(make(54))
      if(shadow)e.sh=[card(shadow)]
      let before
      resolve(team?t.defend(0,e):enemyAttack(e),prompt=>{
        const ctx=combatPrompts.get(prompt)
        if(ctx?.kind==='defend'){
          const old=e.sh
          if(shadow)e.sh=[new Proxy({},{get(){throw Error('Preview inspected a shadow')}})]
          try{before=combatForecast(ctx,[],guard)}finally{e.sh=old}
          assert.equal(before.hidden,!!shadow)
          assert.equal(before.power,atk(e)+1)
          assert(!guard.t)
          return prompt.opts.findIndex(o=>o.c===guard)
        }
        if(ctx?.kind==='revealed'){
          const after=combatForecast(ctx,[],null)
          assert(!after.hidden)
          assert.equal(after.power,before.power+Number(shadow===80))
          assert.equal(after.armor,shadow===97?0:before.armor)
        }
        return 0
      })
      const power=before.power+Number(shadow===80),armor=shadow===97?0:before.armor
      assert.equal(guard.d,Math.max(0,power-armor))
      checkScene({power,armor,hits:guard.d})
    }
    // Stand Together adds defense once. The group still chooses one recipient.
    reset()
    const foe=make(93),guards=heroes().filter(h=>[D.bifur,D.ori].includes(h.i))
    S.fight=[foe];(team?coop.seat(0):S).together=true
    const grouped=defenseResult(foe,guards)
    assert(grouped.hits>0)
    guards[0].a.push(make(54))
    resolve(team?t.defend(0,foe):enemyAttack(foe),prompt=>{
      const ctx=combatPrompts.get(prompt)
      if(ctx?.kind==='damage'){
        const chosen=combatForecast(ctx,[],guards[0])
        assert.equal(chosen.hits,grouped.hits)
        return prompt.opts.findIndex(o=>o.c===guards[0])
      }
      if(ctx?.kind==='defend'||ctx?.kind==='group'){
        if(ctx.kind==='group')assert(prompt.opts.filter(o=>o.c).every(o=>o.sub.includes('pertahanan')||o.sub==='Batal pilih'))
        const k=prompt.opts.findIndex(o=>guards.includes(o.c)&&!prompt.sel.includes(o.c))
        return k>=0?k:prompt.opts.findIndex(o=>!o.c)
      }
      return 0
    })
    assert.deepEqual(guards.map(h=>h.d),[grouped.hits,0])
    checkScene(grouped)
    console.log(n+'P · quest, progress cap, strike, defense, hidden shadows and animations agree')
  }
}
new Function('data','assert',source+'\n('+test.toString()+')()')(data,assert)
