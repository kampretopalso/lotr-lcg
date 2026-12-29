// Compare the actual offline bundles. No network, browser profile or real saves.
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const {performance} = require('node:perf_hooks')
const latest = process.argv.includes('--v135')
const v136 = process.argv.includes('--v136')
const baseline = v136 ? '91ba1fb45e010747927b3aaf29f1a300285d8ff4' : latest ? 'e0b32eb8a59a7127f758bfc57b207457c10f961d' : '2e458a1fb0b233218d2691d5153ff92f0a796bc8'
const path = 'dist/LOTR-Dark-of-Mirkwood.html'
const standard = require('../routes-standard.json')
const solo = require('../routes1.json')[0]

function runner() {
  // Keep both runs on the same 12-hero collection for the recorded campaign.
  if (typeof ownsDurin !== 'undefined') ownsDurin=false
  if (typeof ownsElves !== 'undefined') ownsElves=false
  prefs.sound = prefs.motion = false
  const samples = []
  function prepare() {
    main8(); clear8()
    const cfg = setupRoster({party:trios[4],build:'preset',sc:0,easy:true,seed:solo.seed,
      camp:freshCamp(trios[4],'solo-test')})
    samples.push({cfg:{...cfg,explain:true},seq:solo.seq})
    for (const n of [2,3,4]) {
      main8(); clear8(); inHub=selecting=false
      duoHome(true); action('co-size-'+(n-2)); action('co-level-1')
      for (const [sc,rec] of standard[n].entries()) {
        if (sc) {
          action('co-next')
          for (let j=0;j<n;j++) {
            action('co-fill-'+j)
            if (rec.lists?.[j]) {action('co-edit-'+j);dbChange([...rec.lists[j]]);action('db-use')}
          }
        }
        const gift=!sc && lobby.gift
        action('co-start')
        if (gift) action('co-legacy-0')
        startDuo({...coConfig,seed:rec.seed})
        assert.equal(S.sc,sc)
        samples.push({cfg:structuredClone(coConfig),seq:rec.seq})
        for (const k of rec.seq) {coHist.push(k); P=coIt.next(k).value}
        assert(S.end?.win)
        duoSave();showDuo()
      }
    }
    return samples.reduce((n,s)=>n+s.seq.length,0)
  }
  function replay(check) {
    for(const {cfg,seq} of samples) {
      const config=structuredClone(cfg)
      markSession(config,config.seats ? null : {rules:11})
      const iter=config.seats ? coop.game(config) : game(config)
      let prompt=iter.next().value
      for(const k of seq) {
        if (check) {
          const unit=c=>[c.i,c.u,c.ctrl,c.owner,c.d,c.r,c.p,c.t,c.q,c.a.map(unit),c.sh.map(unit),c.b]
          check([S.seed,S.first,S.sc,S.q,S.phase,S.progress,S.round,
            [S.team,S.stage,S.fight,S.enc,S.ed,S.victory].map(a=>a.map(unit)),S.loc&&unit(S.loc),
            (S.players||[S]).map(p=>[p.threat,p.out,...[p.hand,p.deck,p.dead,p.bin].map(a=>a.map(unit))]),
            prompt.p,prompt.title,prompt.desc,prompt.opts.map(o=>[o.label,o.sub,o.c?.u])])
        }
        prompt=iter.next(k).value
      }
      if(!S.end?.win || prompt) throw Error('Replay failed at '+config.sc)
      if(check)check([S.end,S.round,S.progress,S.seed])
    }
  }
  return {prepare,replay}
}
function load(html) {
  const src=html.split('<script>')[1].split('</script>')[0]
    .replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")
  const noop=()=>{}, mem=new Map(), nodes={}
  const stub=()=>({value:'',style:{setProperty:noop},setAttribute:noop,
    classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,close:noop,
    showModal:noop,querySelectorAll:()=>[],querySelector:()=>null})
  const doc={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),
    createElement:stub,querySelectorAll:()=>[],addEventListener:noop}
  const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),
    removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}}
  const app=new Function('assert','standard','solo','localStorage','document','window','addEventListener',
    src+'\nreturn ('+runner.toString()+')()')(assert,structuredClone(standard),solo,storage,doc,
      {scrollTo:noop,addEventListener:noop},noop)
  const choices=app.prepare(), hash=createHash('sha256')
  app.replay(row=>hash.update(JSON.stringify(row)+'\n'))
  return {bytes:Buffer.byteLength(html),choices,digest:hash.digest('hex'),run:app.replay,times:[]}
}
const old=load(execFileSync('git',['show',baseline+':'+path],{maxBuffer:64*1024**2,encoding:'utf8'}))
const current=load(fs.readFileSync(path,'utf8'))
assert.equal(old.choices,4993)
assert.equal(current.choices,old.choices)
assert.equal(current.digest,old.digest)
for(let i=0;i<5;i++){old.run();current.run()}
for(let i=0;i<20;i++)for(const version of i%2?[old,current]:[current,old]){
  const start=performance.now()
  version.run()
  version.times.push(performance.now()-start)
}
console.log('Node',process.version,'16 wins, decisions:',old.choices,'digest:',old.digest)
for(const [name,app] of [[v136?'1.3.6':latest?'1.3.5':'1.3.4',old],['local',current]]){
  app.times.sort((a,b)=>a-b)
  console.log(name,app.bytes,'bytes, median',((app.times[9]+app.times[10])/2).toFixed(2),
    'ms, p95',app.times[18].toFixed(2),'ms')
}
