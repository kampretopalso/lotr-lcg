// Play the first chapter against fixed v1.3 choices, including legacy journals.
// Only --record-v13 may update the fixture. It always reads the audited commit.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');
const base = '214078b6a024e004c7a6a0a02f92aa5e8e39ba88';
const record = process.argv.includes('--record-v13');
const reference = record || process.argv.includes('--verify-v13');
const fromGit = (sha,path) => execFileSync('git', ['show', sha + ':' + path],
  {encoding:'utf8', maxBuffer:64*1024**2});
const read = path => reference ? fromGit(base,path) : fs.readFileSync(path,'utf8');
const fixture = 'tests/reference-v1.3.json';
const bundle = 'dist/LOTR-Dark-of-Mirkwood.html';
const script = html => html.split('<script>')[1].split('</script>')[0]
  .replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0");
const src = script(read(bundle));
const checkJournals = process.argv.includes('--verify-journals');
if (checkJournals && reference) throw Error('Run journal verification on the current build only');
const json = path => JSON.parse(read(path));
const standard = json('routes-standard.json');
const result = {base, games:[]};

function play(n, modern, recording, transfer) {
  main8();clear8();prefs.forecast=true;
  const {seed, seq} = recording;
  if (transfer?.packet) {
    confirmJournal(unpackJournal(transfer.packet));
    recoverJournal();
    const copy = saveRows.findIndex(f=>f.copy);
    assert(copy >= 0);
    load8(copy);
    assert.equal((n===1?hist:coHist).length,transfer.at);
    if(n>1)assert.equal(seenBy,null);
  } else if (modern) {
    duoHome(true);action('co-size-'+(n-2));action('co-level-1');
    const offer=lobby.gift;
    action('co-start');
    if(offer)action('co-legacy-0');
    startDuo({...coConfig,seed});
  } else if (n === 1) {
    start(setupRoster({party:trios[4],build:'preset',sc:0,easy:true,seed,
      camp:freshCamp(trios[4],'solo-test')}),[],{rules:11});
  } else startDuo(recording.config, [], {rules:11});

  const unit = c => [c.i,c.u,c.ctrl,c.owner,c.d,c.t,c.r,c.p,c.q,c.a.map(unit),c.sh.map(unit)];
  function snapshot() {
    const seats = (S.players || [S]).map(p=>[p.threat,p.out,p.hand.map(unit),
      p.deck.map(unit),p.bin.map(unit),p.dead.map(unit)]);
    const zones = [S.team,S.fight,S.stage,S.enc,S.ed,S.victory].map(z=>z.map(unit));
    const prompt = P && [P.title,P.desc,P.mode,P.p,P.opts.map(o=>[o.label,o.sub,o.c?.i,o.c?.u])];
    sample([S.seed,S.uid,S.round,S.phase,S.first,S.q,S.progress,seats,zones,
      S.loc && unit(S.loc),prompt,S.end]);
  }
  for(const [i,k] of seq.entries()){
    if (transfer?.packet && i < transfer.at) continue;
    if (transfer && !transfer.packet && i === transfer.at) {
      if (n === 1) save(); else duoSave();
      return JSON.parse(JSON.stringify(packJournal(archiveRows()[0])));
    }
    assert(P?.opts[k], n+'P step '+i+' '+P?.title);
    snapshot();
    (n===1?hist:coHist).push(k);
    P=(n===1?it:coIt).next(k).value;
  }
  snapshot();
  assert(S.end?.win);
  return {players:n, rules:rulesFor(S.cfg), steps:seq.length, round:S.round, progress:S.progress};
}
function isolatedGame(source,digest) {
  const mem = new Map();
  const storage = {getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),
    removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
  const noop = ()=>{};
  const stub = ()=>({value:'',style:{setProperty:noop},setAttribute:noop,
    classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,close:noop,
    showModal:noop,querySelectorAll:()=>[],querySelector:()=>null});
  const nodes = {};
  const document = {body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),
    createElement:stub,querySelectorAll:()=>[],addEventListener:noop};
  const sample = row=>digest.update(JSON.stringify(row)+'\n');
  return new Function('assert','sample','localStorage','document','window','addEventListener',
    source+'\nreturn ('+play.toString()+')')(assert,sample,storage,document,{scrollTo:noop,addEventListener:noop},noop);
}
// Transfer journals mid-game via the actual export and import code, running
// each version in its own context. Digest the entire game across the boundary.
const v134 = '2e458a1fb0b233218d2691d5153ff92f0a796bc8';
const v136 = '91ba1fb45e010747927b3aaf29f1a300285d8ff4';
const v135 = 'e0b32eb8a59a7127f758bfc57b207457c10f961d';
const v140 = 'e7a10e24e2ca61b291ca1345337243e8309b4221';
const v150 = '2456b5cba89c89589a83b8df1b1a4b91f80537ac';
const v151 = '2795fe1419b83b82c5c20ee1c010987c7ab427f5';
const v152 = '27cd1bfb06852f29057e4b8f98641a8972ed8583';
const v153 = 'cdd3c0e707e9bb93c6b660bdd38b3b841591e626';
const v154 = '0106d5bd216d9135d93890f50c0431a688d2b121';
const inputs=checkJournals?[base,'0ae1c8a874fa9e09cfe241ea7e2cc1dc3a49c8d3','2903264364f453df6fd64ae75347254ff5200dd6','2d31d494494677ac082288fff96458ba1a14d6fa',v134,v135,v136,v140,v150,v151,v152,v153,v154]:[null];
for (const sha of inputs) {
  const historical=sha && script(fromGit(sha,bundle));
  result.games=[];
  for (const n of [1,2,3,4]) for (const modern of n===1?[false]:[false,true]) {
    const recording=modern ? standard[n][0] : json('routes'+n+'.json')[0];
    const digest=createHash('sha256');
    const at=Math.floor(recording.seq.length/2);
    const packet=historical && isolatedGame(historical,digest)(n,modern,structuredClone(recording),{at});
    const end=isolatedGame(src,digest)(n,modern,recording,packet?{at,packet}:null);
    result.games.push({...end,digest:digest.digest('hex')});
  }
  if (record) {
    fs.writeFileSync(fixture, JSON.stringify(result,null,2)+'\n');
    continue;
  }
  const expected=JSON.parse(fs.readFileSync(fixture,'utf8'));
  // Fresh games use 16. Every historical transfer retains its writer's rules.
  const rules = !sha && !reference ? 16 :
    [v134,v135,v136,v140,v150,v151,v152,v153,v154].includes(sha) ? 15 : 14;
  for (const game of expected.games) if (game.rules===14) game.rules=rules;
  assert.deepEqual(result,expected);
  if (sha) console.log(sha.slice(0,7), 'journal transfers passed:',result.games.length);
}
console.log('v1.3 parity:',result.games.length,'wins,',result.games.reduce((a,x)=>a+x.steps,0),'choices');
