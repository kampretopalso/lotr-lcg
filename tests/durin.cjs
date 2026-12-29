const fs = require('node:fs');
const assert = require('node:assert/strict');
const script = fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{};
const node=()=>({style:{setProperty:noop},classList:{remove:noop,add:noop,toggle:noop},
  querySelector:()=>null,querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,
  showModal:noop,close:noop});
const inventory=require('../expansions/inventory.json').MEC103.cards
function run(src,tests) {
  const doc={body:node(),documentElement:node(),querySelector:node,addEventListener:noop};
  new Function('inventory','assert','document','window','localStorage',src+'\n;('+tests.toString()+')()')(
    inventory,assert,doc,{scrollTo:noop,addEventListener:noop},{getItem:()=>null});
}

run(script,function(){
  const ids=trios[6], list=deckList(6), presets=setupRoster({party:ids,build:'preset',sc:0,easy:false,seed:17})
  assert.deepEqual(ids,[190,191,192])
  assert.deepEqual(presets.list,list)
  assert.deepEqual(buildDeck(ids),list)
  assert.equal(list.length,50)
  assert.equal(setupTips(ids,list,false).length,2)
  assert.deepEqual([...ids,...list],inventory.flatMap((c,i)=>Array(c.starter).fill(i+190)))
  assert.deepEqual(['Ally','Attachment','Event'].map(t=>list.filter(i=>C[i].type===t).length),[25,13,12])
  assert.equal(C.slice(190,221).reduce((n,x)=>n+x.copies,0),82)
  for(const [j,c] of C.slice(190,221).entries()){
    const e=library132.byRuntime.get(190+j)
    assert.equal(e.printId,'MEC103-'+String(j+1).padStart(3,'0'))
    assert.equal(e.text,c.source.text)
    assert(c.effect_summary && c.effect_summary!==c.source.text)
    for(const key of ['cost','attack','defense','willpower','threat_cost','hit_points','unique'])
      assert.equal(e[key]??0,c[key]??0)
  }
  assert.throws(()=>deckStatus(ids,[72,199,199,72]),/Maksimal/)
  assert.throws(()=>deckStatus(ids,[202,202,202]),/Stok/)
  assert.throws(()=>deckStatus(ids,[D.ring,D.ring]),/Stok/)
  assert(deckStatus(ids,list).ready)
  assert.equal(deckList(0).length,47)
  let combinations=0
  for(const a of heroIds)for(const b of heroIds)for(const c of heroIds)if(a<b&&b<c&&c>=D.dain&&c<E.celeborn){
    const party=[a,b,c]
    for(const style of ['auto','allies']){
      const deck=buildDeck(party,0,style)
      verifyDeck(party,deck)
      assert(deckStatus(party,deck).ready)
      assert.equal(deck.length,50)
      assert(deck.some(i=>i>=D.dain))
    }
    combinations++
  }
  assert.equal(combinations,340)
  function runStep(gen,choose=()=>0){
    let r=gen.next(),count=0
    while(!r.done){
      const k=choose(r.value)
      assert(r.value.opts[k],r.value.title+' · '+k)
      assert(++count<80)
      r=gen.next(k)
    }
    return r.value
  }
  const fresh=()=>{
    init(presets);S.phase=1;S.setting=false;S.hand=[];S.bin=[]
    for(const h of heroes())h.r=6
    return heroes()
  }
  const play=(i,choose)=>{
    const c=card(i);S.hand.push(c)
    assert.equal(reason(c),'',c.name)
    runStep(use(c),choose)
    return c
  }
  const ally=i=>{const c=card(i);S.team.push(c);return c}
  const put=(i,h)=>{const a=card(i);assert(targets(a).includes(h));runStep(attach(h,a));return a}
  // Following a hint must select a target instead of cancelling and suggesting the same card again.
  duoPlaying=inHub=selecting=false
  cfg=presets
  for(const i of [D.song,38,39]){
    fresh()
    S.phase=2
    S.stage=[card(74),card(86)]
    const c=card(i)
    S.hand.push(c)
    const action=use(c)
    P=action.next().value
    assert.equal(P.mode,'target',c.name)
    const {k}=advice()
    assert(P.opts[k].c,c.name+' · '+P.title+' · '+k)
    let step=action.next(k)
    while(!step.done)step=action.next(0)
    assert(!S.hand.includes(c))
  }
  P=null
  let [d,o,b]=fresh()
  assert.equal(S.threat,26)
  assert.equal(atk(d),3);assert.equal(wp(o),o.willpower+1)
  assert.equal(wp(card(D.keeper)),C[D.keeper].willpower)
  assert.equal(projectedStrike([d,b],card(74)),d.attack+b.attack)
  assert.equal(questProjection({sel:[d,o]}).force,d.willpower+o.willpower)
  d.t=true;assert.equal(atk(b),b.attack);assert.equal(wp(d),1)
  const cram=put(D.cram,d);runStep(ability(cram))
  assert(!d.t && S.bin.includes(cram));assert.equal(atk(b),b.attack+1)
  runStep(ability(b));assert.equal(b.r,7);assert(!abilities().includes(b))
  S.round++;assert(abilities().includes(b))
  const keeper=ally(D.keeper);assert(!able(keeper));assert(!allows(keeper,'defend'))
  d.t=true;runStep(ability(keeper));assert(!d.t && keeper.t && o.r===5)
  const bombur=ally(D.bombur),l=card(86);S.stage=[l]
  runStep(ability(bombur));assert.equal(risk(l),l.threat-1)
  const before=S.hand.length;soloDurin.resource(0);assert.equal(S.hand.length,before+1)
  const belt=put(D.belt,d);runStep(ability(belt),()=>3);assert(match(d,'Spirit'))
  play(D.song);assert.equal(def(d),5)
  expireBonuses('phase');assert(!match(d,'Spirit'));assert.equal(def(d),5)
  expireBonuses('round');assert.equal(def(d),3)
  const ring=put(D.ring,d);assert(!targets(card(D.ring)).includes(d))
  runStep(ability(ring));assert(ring.t && S.threat===27)
  const herbs=put(D.herbs,o);d.d=3;runStep(ability(herbs));assert(o.t && !d.d)
  play(D.lure);assert(S.team.every(h=>!h.t))
  const map=put(D.map,d);S.loc=card(77);S.phase=3
  assert(abilities().includes(map));runStep(ability(map));assert.equal(S.loc,l);assert(S.stage.some(by(77)))
  ;[d,o,b]=fresh()
  const dori=ally(D.dori);runStep(damage(d,1));assert.equal(d.d,0);assert.equal(dori.d,1)
  dori.t=false;dori.d=0;runStep(splash([d,dori],1,'Uji'));assert.equal(d.d,0);assert.equal(dori.d,2)
  ;[d,o,b]=fresh()
  const king=put(D.king,d)
  S.deck=[card(72),card(D.cache)]
  runStep(ability(king));assert.equal(d.r,8);assert.equal(S.hand[0].i,72)
  assert.equal(S.bin[0].i,D.cache)
  king.t=false;S.deck=[card(13),card(D.miner)]
  runStep(ability(king));assert(S.team.some(by(D.miner)));assert(!S.bin.some(by(D.miner)))
  const start=d.r;play(D.gloin);assert.equal(d.r,start-1)
  const legacy=put(D.legacy,d);S.deck=[card(D.miner),card(14),card(15),card(16),card(17)]
  play(D.prospector);assert(legacy.t);assert.equal(S.team.filter(by(D.miner)).length,2)
  const extra=S.hand.length
  play(D.idle);assert.equal(S.hand.length,extra+1);assert(d.t && o.t && b.t)
  ;[d,o,b]=fresh()
  const budget=sum(heroes(),h=>h.r);play(D.cache)
  assert.equal(sum(heroes(),h=>h.r),budget-1);assert.equal(S.hand.length,1)
  ally(D.keeper);ally(D.keeper)
  S.deck=[card(15),card(15),card(72),card(72),card(72)];play(D.tale)
  assert.equal(S.team.filter(by(15)).length,2);assert(!S.team.some(by(72)))
  const elder=ally(D.elder);S.enc=[card(86)]
  runStep(cardModules.soloQuestEffects(soloAPI,S,[elder]))
  assert.equal(S.progress,1)
  S.enc=[card(74)];runStep(cardModules.soloQuestEffects(soloAPI,S,[elder]))
  assert.equal(wp(elder),elder.willpower)
  ;[d,o,b]=fresh()
  S.team.splice(2,1,card(D.nori))
  const nori=heroes()[2];nori.r=3
  S.deck=[card(D.fili)]
  play(D.kili);assert(S.team.some(by(D.fili)));assert.equal(S.threat,25)
  const pipe=put(D.pipe,o),zigil=ally(D.zigil)
  assert(!targets(card(D.pipe)).includes(o))
  S.deck=[card(72),card(72),card(14)]
  runStep(ability(zigil),q=>q.title==='Zigil Miner' && q.opts.length===7?5:0)
  assert.equal(d.r,8);assert(pipe.t && S.deck.at(-1).i===72)
  nori.r=2;S.deck=[card(14),card(13)]
  play(D.guard);assert.equal(nori.r,0);assert.equal(S.deck.length,0)
  console.log('MEC103 · exact starter, 31 printings, four heroes, allies, equipment, events and discard triggers')
  const {init2,piece,use2,ability2,abilities2,hurt2}=coop.test
  for(const n of [2,3,4]){
    const config={first:0,sc:0,seed:31,easy:true,seats:[ids,trios[0],trios[1],trios[2]].slice(0,n).map(t=>newDuoSeat(t))}
    init2(config);S.setting=false;S.phase=1
    assert(!canEnter(piece(D.gloin,0)))
    const donor=heroes().find(h=>h.ctrl===1),bifur=heroes().find(by(D.bifur))
    assert(abilities2(1).includes(bifur))
    runStep(ability2(1,bifur));assert.equal(donor.r,0);assert.equal(bifur.r,2)
    assert(!abilities2(0).includes(bifur))
    const guard=piece(D.guard,0);S.team.push(guard)
    const enemy=card(74);enemy.ctrl=1;S.fight.push(enemy)
    assert(coop.supporters('sentinel',1,enemy).some(x=>x.cards.includes(guard)))
    const g=heroes().find(by(2))
    assert.equal(wp(g),g.willpower+1)
    heroes()[0].t=true;assert.equal(wp(g),g.willpower)
    const protector=piece(D.dori,0);S.team.push(protector)
    runStep(hurt2(g,1));assert.equal(g.d,0);assert.equal(protector.d,1)
    const event=piece(D.lure,0);heroes()[0].r=3;S.players[0].hand.push(event);g.t=true
    runStep(use2(0,event));assert(!heroes()[0].t && !g.t && !protector.t)
    console.log(n+'P · unique Glóin, Bifur, Dáin, Dori, Sentinel, Lure of Moria')
  }
  // Only public decisions, never rewrite a hand, card, board or draw order.
  // Reopen each game immediately before and after the first card play.
  let reopened=0, plays=0
  for(const easy of [true,false]) for(const n of [1,2,3,4]) for(const sc of [0,1,2,3,4]){
    const cfg=n===1?{...presets,sc,easy}:{
      sc,easy,first:0,seed:17,seats:[ids,trios[0],trios[1],trios[2]].slice(0,n).map(t=>newDuoSeat(t,sc))
    }
    const session=openSession(cfg),history=[]
    const view=g=>g.viewFor(g.viewFor(null).active)
    function restore(){
      const g=openSession(JSON.parse(JSON.stringify(cfg)))
      for(const [p,k] of history)g.respond(p,k)
      assert.deepEqual(view(g),view(session));reopened++
    }
    let played=false
    for(let i=0;i<240;i++){
      const current=view(session)
      assert.equal(session.viewFor(null).hand.length,0)
      if(current.end || current.round>1)break
      const {title,options}=current.decision
      let k=0
      const choice=options.findIndex(o=>current.hand.some(c=>c.i>=190 && c.name===o.label))
      const selecting=!played && current.active===0 && title==='Persiapan' && choice>=0
      if(selecting){restore();k=choice;played=true;plays++}
      else if(title!=='Persiapan'){
        const pass=options.findIndex(o=>/^(Lewati|Lanjutkan|Kirim ke misi|Selesai|Tanpa pembela|Konfirmasi)/.test(o.label))
        if(pass>=0)k=pass
      }
      history.push([current.active,k]);session.respond(current.active,k)
      if(selecting)restore()
    }
    assert(view(session).round>=2 || view(session).end,'Ronde macet · '+n+'P · '+sc)
    restore()
  }
  assert.equal(plays,40)
  lobby={previous:trios.slice(0,4).map(t=>[...t]),seats:trios.slice(0,4).map(t=>newDuoSeat(t)),camp:{durin:true,fallen:[0]}}
  lobby.seats[0].ids[0]=null;reserveFallback()
  assert.equal(lobby.seats[0].ids[0],null);assert(legalHero(0,0,D.dain))
  lobby.camp.durin=false;reserveFallback()
  assert.equal(lobby.seats[0].ids[0],0);assert.equal(lobby.camp.personal[0],1)
  console.log('40 starts with Dwarves ·',plays,'plays ·',reopened,'deterministic restores')
})
