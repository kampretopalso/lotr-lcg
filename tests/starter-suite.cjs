const fs = require('node:fs');
const assert = require('node:assert/strict');
const script = fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{};
const node=()=>({style:{setProperty:noop},classList:{remove:noop,add:noop,toggle:noop},
  querySelector:()=>null,querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,
  showModal:noop,close:noop});

// Run each pack's fixtures inside the same offline runtime used by players.
module.exports = function starterSuite(spec, cases) {
  const inventory=require('../expansions/inventory.json')[spec.code].cards
  const doc={body:node(),documentElement:node(),querySelector:node,addEventListener:noop}
  const invoke=';('+checkStarter.toString()+')(spec,inventory,'+cases.toString()+')'
  new Function('spec','inventory','assert','document','window','localStorage',script+'\n'+invoke)(
    spec,inventory,assert,doc,{scrollTo:noop,addEventListener:noop},{getItem:()=>null})
}

function checkStarter({code,deck,first,counts,combinations},inventory,cases){
  const ids=trios[deck],list=deckList(deck),presets=setupRoster({party:ids,build:'preset',sc:0,easy:false,seed:17})
  const pack=starterPool.active.find(x=>x.code===code)
  assert(pack)
  assert.deepEqual(ids,[first,first+1,first+2])
  assert.deepEqual(presets.list,list)
  assert.equal(deckTitle(setupRoster({party:ids,sc:0,seed:1})),pack.name)
  assert.deepEqual(buildDeck(ids),list)
  assert.equal(list.length,50)
  assert(deckStatus(ids,list).ready)
  assert.equal(setupTips(ids,list,false).length,2)
  assert.deepEqual([...ids,...list],inventory.flatMap((c,i)=>Array(c.starter).fill(i+first)))
  assert.deepEqual(['Ally','Attachment','Event'].map(t=>list.filter(i=>C[i].type===t).length),counts)
  assert.equal(inventory.reduce((n,x)=>n+x.quantity,0),82)
  for(const [j,item] of inventory.entries()){
    const i=first+j,c=C[i],e=library132.byRuntime.get(i)
    assert.equal(packOf(i),pack.key)
    assert.equal(e.printId,code+'-'+String(j+1).padStart(3,'0'))
    assert.equal(e.text,c.source.text)
    assert.equal(e.quantity,c.copies)
    assert.equal(item.quantity,c.copies)
    assert(c.effect_summary&&c.effect_summary!==c.source.text)
    for(const key of ['cost','attack','defense','willpower','threat_cost','hit_points','unique'])
      assert.equal(e[key]??0,c[key]??0)
  }
  let checked=0
  for(const a of heroIds)for(const b of heroIds)for(const c of heroIds)if(a<b&&b<c&&packOf(c)===pack.key){
    const party=[a,b,c]
    for(const style of ['auto','allies']){
      const cards=buildDeck(party,0,style)
      verifyDeck(party,cards)
      assert(deckStatus(party,cards).ready)
      assert.equal(cards.length,50)
      assert(cards.some(i=>packOf(i)===pack.key),party.join(','))
    }
    checked++
  }
  assert.equal(checked,combinations)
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
    markSession(presets);init(presets);S.phase=1;S.setting=false;S.hand=[];S.bin=[]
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
  cases({ids,list,presets,runStep,fresh,play,ally,put})

  // Only public decisions. Restore directly from an index journal on both
  // sides of a card play, then compare the end of the opening round.
  let reopened=0,plays=0
  for(const easy of [true,false])for(const n of [1,2,3,4])for(const sc of [0,1,2,3,4]){
    const cfg=n===1?{...presets,sc,easy}:{
      sc,easy,first:0,seed:17,seats:[ids,trios[0],trios[1],trios[2]].slice(0,n).map(t=>newDuoSeat(t,sc))
    }
    const session=openSession(cfg),history=[]
    const view=g=>g.viewFor(g.viewFor(null).active)
    function restore(){
      const current=view(session)
      const file={rules:16,hist:history,round:current.round,phase:current.phase,win:current.end?.win??null}
      const restored=openSession(cfg,JSON.parse(JSON.stringify(file)))
      assert.deepEqual(view(restored),current)
      reopened++
    }
    let played=false
    for(let step=0;step<240;step++){
      const current=view(session)
      assert.equal(session.viewFor(null).hand.length,0)
      if(current.end || current.round>1)break
      const {title,options}=current.decision
      let k=0
      const choice=current.hand.find(h=>packOf(h.i)===pack.key && h.option>=0)
      const selecting=!played && current.active===0 && title==='Persiapan' && choice
      if(selecting){restore();k=choice.option;played=true;plays++}
      else if(title!=='Persiapan'){
        const pass=options.findIndex(o=>/^(Lewati|Lanjutkan|Kirim ke misi|Selesai|Tanpa pembela|Konfirmasi)/.test(o.label))
        if(pass>=0)k=pass
      }
      history.push(k);session.respond(current.active,k)
      if(selecting)restore()
    }
    assert(played,code+' · '+n+'P · '+sc)
    assert(view(session).round>=2 || view(session).end,'Ronde macet · '+n+'P · '+sc)
    restore()
  }
  assert.equal(plays,40)
  assert.equal(reopened,120)
  console.log(code,checked,'hero trios ·',plays,'plays ·',reopened,'deterministic restores')
}
