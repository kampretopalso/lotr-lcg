const fs = require('node:fs');
const assert = require('node:assert/strict');
const script = fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{};
const node=()=>({style:{setProperty:noop},classList:{remove:noop,add:noop,toggle:noop},
  querySelector:()=>null,querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,
  showModal:noop,close:noop});
function run(src,tests) {
  const doc={body:node(),documentElement:node(),querySelector:node,addEventListener:noop};
  new Function('assert','document','window','localStorage',src+'\n;('+tests.toString()+')()')(
    assert,doc,{scrollTo:noop,addEventListener:noop},{getItem:()=>null});
}

run(script,function payments(){
  const {init2,piece,actions,use2,ability2}=coop.test
  function resolve(gen,answer=()=>0){
    let r=gen.next(),limit=50
    while(!r.done){
      P=r.value
      const k=answer(P,planPrompts.get(P))
      assert(--limit&&P.opts[k],P.title+' · '+k)
      r=gen.next(k)
    }
  }
  for(const n of [1,2,3,4]){
    const team=n>1,p=team?1:null
    const make=i=>team?piece(i,p):card(i)
    const start=(ids=trios[7])=>{
      inHub=selecting=false;duoPlaying=team;seenBy=p;prefs.forecast=true
      if(team){
        const roster=[ids,...trios.slice(0,4).filter(t=>t!==ids)].slice(0,n)
        ;[roster[0],roster[1]]=[roster[1],roster[0]]
        coConfig={first:0,sc:0,seed:31,easy:true,seats:roster.map(t=>newDuoSeat(t))}
        markSession(coConfig);init2(coConfig)
      }else{
        cfg=setupRoster({party:ids,build:'preset',sc:0,easy:false,seed:17})
        markSession(cfg);init(cfg)
      }
      S.phase=1;S.setting=false
      const s=team?S.players[p]:S
      s.hand=[];s.bin=[]
      for(const h of heroes())h.r=team&&h.ctrl!==p?9:0
      return s
    }
    const own=()=>heroes().filter(h=>!team||h.ctrl===p)
    const fundsNow=()=>sum(own(),h=>h.r)
    const hand=i=>{const c=make(i);s.hand.push(c);return c}
    const play=(c,free=false)=>team?use2(p,c,free):use(c,free)
    const blocked=c=>team?coop.reason(p,c,true):reason(c)
    const preview=c=>{
      P=(team?actions('Persiapan','','Selesai',p,true):windowActions('Persiapan','','Selesai',true)).next().value
      const before=JSON.stringify(S)
      const q=paymentProjection(c,p)
      assert.equal(q.cost,actionPrice(c,p))
      assert.equal(optionFor(c)>=0,!blocked(c))
      if(team)coRead(c);else detailPage(c)
      if(!blocked(c))assert(modal.innerHTML.includes('Mainkan · '+paymentLabel(q)),c.name)
      assert(modal.innerHTML.includes('Sumber bekal'))
      assert.equal(JSON.stringify(S),before)
      return q
    }
    const discount=()=>{
      const a=make(E.lorien);own()[0].a.push(a)
      resolve(team?ability2(p,a):ability(a))
    }
    let s=start()
    const lord=own()[0],guide=hand(E.guide)
    lord.r=1
    assert(!preview(guide).enough)
    lord.r=2
    assert.equal(preview(guide).cost,2)
    discount()
    const q=preview(guide)
    assert.equal(q.printed,2);assert.equal(q.cost,1)
    assert.equal(handPriceTag(guide),'Bayar 1 bekal')
    assert.match(modal.innerHTML,/Mainkan · 1 bekal/)
    assert.match(modal.innerHTML,/Biaya turun dari 2 menjadi 1/)
    assert.equal(q.rows.length,1)
    const other=hand(E.guide)
    preview(other)
    const copies=handTiles(visibleCards()).filter(c=>c.i===E.guide)
    assert.equal(copies.length,2)
    assert.notEqual(optionFor(copies[0]),optionFor(copies[1]))
    for(const copy of copies){
      assert.equal(P.opts[optionFor(copy)].c.u,copy.u)
      assert.notEqual(P.opts[optionFor(copy)].c,copy)
      assert.equal(handPlan12(copy).q.cost,1)
    }
    s.hand.pop()
    const stone=hand(20)
    preview(stone)
    assert.match(modal.innerHTML,/Sasaran yang bisa dipilih/)
    if(team){
      seenBy=null
      assert.equal(handPlan12(stone),null)
      assert.equal(costOnCard12(stone),'')
      seenBy=p
    }
    resolve(play(stone),prompt=>prompt.opts.length-1)
    assert(s.hand.includes(stone)&&lord.r===2)
    assert.equal(preview(guide).cost,1)
    resolve(play(guide))
    assert.equal(lord.r,q.rows[0].after)
    assert(S.team.includes(guide))
    assert.equal(preview(hand(E.guide)).cost,2)
    assert(heroes().every(h=>own().includes(h)||h.r===9))

    s=start();own()[1].r=1;discount()
    const refugee=hand(E.refugee)
    assert.equal(preview(refugee).cost,1)
    resolve(play(refugee))
    assert.equal(fundsNow(),0);assert.equal(actionPrice(make(E.guide),p),2)
    s=start();discount();S.phase=2
    assert.equal(actionPrice(make(E.guide),p),2)

    s=start(trios[3])
    const elrond=make(E.elrond)
    S.team[S.team.indexOf(own()[0])]=elrond;elrond.r=2
    const allyOnly=hand(E.guide)
    assert(preview(allyOnly).enough)
    assert(!preview(hand(20)).enough)
    resolve(play(allyOnly));assert.equal(elrond.r,0)

    s=start(trios[2])
    const runes=hand(E.runes)
    assert(!preview(runes).enough);assert(blocked(runes))
    const gear=hand(20)
    assert(!preview(gear).enough)
    assert.equal(paymentProjection(gear,p,undefined,null,true).cost,0)
    resolve(play(gear,true),(_,ctx)=>{if(ctx?.panel==='equip')assert(ctx.free&&!ctx.paid);return 0})
    assert(!s.hand.includes(gear));assert.equal(fundsNow(),0)
    const cache=hand(D.cache)
    assert(!preview(cache).enough)
    own()[0].r=1
    assert.equal(preview(cache).cost,1);assert.equal(cache.cost,0)
    resolve(play(cache));assert.equal(fundsNow(),0)
    for(const [funds,discard] of [[4,true],[4,false],[2,true]]){
      s=start(trios[2]);own()[0].r=funds
      s.deck=[make(23),make(23)]
      const guard=hand(D.guard)
      const opt=preview(guard)
      assert.equal(opt.offer.reduced,2)
      if(funds===4){
        assert.match(modal.innerHTML,/Tanpa potongan/)
        assert.match(costOnCard12(guard),/2 bekal \+ buang 2 kartu atau 4 bekal/)
      }
      resolve(play(guard),()=>discard?0:1)
      assert.equal(fundsNow(),funds-(discard?2:4))
      assert.equal(s.deck.length,discard?0:2)
      assert(S.team.includes(guard))
    }
    s=start(trios[2]);own()[0].r=2;s.deck=[make(23)]
    const full=preview(hand(D.guard))
    assert(!full.enough&&!full.offer&&full.cost===4)

    s=start(trios[2])
    const stand=hand(65),ally=make(E.guide)
    own()[0].r=1
    assert(preview(stand).noTarget)
    s.bin.push(ally)
    assert(!preview(stand).enough)
    own()[0].r=2
    assert(preview(stand).variable)
    resolve(play(stand),(prompt,ctx)=>{
      if(ctx?.panel==='variable')assert.match(expense12(ctx,prompt.opts[0]),/2 bekal/)
      return 0
    })
    assert.equal(fundsNow(),0);assert(S.team.includes(ally))
    s=start(trios[3])
    assert(preview(hand(E.runes)).enough)
    own()[0].r=3
    const search=hand(40)
    assert.equal(preview(search).cost,'X')
    if(team)assert.match(modal.innerHTML,/Penerima efek — Pemain 1, Pemain 2/)
    resolve(play(search),(prompt,ctx)=>ctx?.panel==='variable'?1:0)
    assert.equal(fundsNow(),1)
    s=start(trios[1]);S.phase=5;S.fight=[make(93)]
    const spears=hand(50)
    own()[0].r=3
    assert(!paymentProjection(spears,p).enough);assert(blocked(spears))
    own()[1].r=own()[2].r=1
    assert.deepEqual(paymentProjection(spears,p).plan,[1,1,1])
    resolve(play(spears))
    assert.deepEqual(own().map(h=>h.r),[2,0,0])
    if(team){
      // P2 pays for gear attached to P1. P2 prioritizes a non-default hero.
      s=start(trios[0])
      const c=hand(20),[a,b]=own(),host=heroes().find(h=>h.ctrl===0)
      a.r=b.r=2
      const priority=paymentProjection(c,p,undefined,b)
      resolve(play(c),(prompt,ctx)=>prompt.opts.findIndex(o=>o.c===(ctx?.panel==='pay'?b:host)))
      assert(host.a.includes(c));assert.equal(host.r,9)
      assert.deepEqual(own().map(h=>h.r),priority.rows.map(r=>r.after))
    }
    for(const manual of [false,true]){
      s=start(trios[0])
      const c=hand(20),[a,b]=own()
      a.r=1;b.r=2
      const quote=preview(c)
      let picked=false
      resolve(play(c),(prompt,ctx)=>{
        if(ctx?.panel==='pay'&&manual)return prompt.opts.length-1
        if(ctx?.panel==='manual'){
          const k=prompt.opts.findIndex(o=>o.c===a)
          assert.match(expense12(ctx,prompt.opts[k]),/otomatis/)
          assert.match(manualLine12(ctx,a),/1 → 0.*2 → 1/)
          picked=true;return k
        }
        return 0
      })
      assert.equal(picked,manual)
      assert.deepEqual(own().map(h=>h.r),manual?[0,1,0]:quote.rows.map(r=>r.after))
    }
    console.log('Pembayaran '+n+' pemain OK')
  }
})
