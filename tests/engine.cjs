const assert = require('node:assert/strict');
const {buildSync} = require('esbuild');
const source = buildSync({entryPoints:['src/engine/index.ts'], platform:'neutral',
  format:'iife',globalName:'core',bundle:true,write:false}).outputFiles[0].text;
const core = new Function(source + '\nreturn core')();
const left = {seed:0,uid:0}, right = {seed:0,uid:0};
assert.equal(core.nextSeed(0), 1013904223);
const deck = [0,1,2,3,4,5];
assert.equal(core.shuffle(left,deck), deck);
assert.equal(right.seed,0);
assert.deepEqual(core.shuffle(right,[0,1,2,3,4,5]),deck);
assert.equal(left.seed,right.seed);
const catalog = [{name:'Test',type:'Ally',traits:[]}];
const a = core.makeCard(left,catalog,{0:3},0);
const b = core.makeCard(left,catalog,{0:3},0);
assert.equal(a.i,3);
assert.equal(b.u,2);
assert.equal(right.uid,0);
assert.throws(()=>core.makeCard(left,catalog,{},1), RangeError);
assert.equal(left.uid,2);
core.forSeat(a,1);
a.ctrl=0;
assert.equal(a.owner,1);
a.sh.push(b);
assert.deepEqual(b.sh,[]);
assert.deepEqual(core.field({stage:[b],fight:[],loc:a}),[b,a]);
assert.deepEqual(core.playerOrder([{}, {out:true}, {}, {}],2),[2,3,0]);
assert.deepEqual(core.playerOrder([{},{}],2),[0,1]);
assert.equal(core.netHits(1,3),0);
core.setPhase(left,6);
assert.throws(()=>core.setPhase(left,7),RangeError);
assert.equal(left.phase,6);
const choice = {p:0,title:'Uji',desc:'',opts:[core.option('Lewati',null),core.option('Pilih',a)]};
assert.equal(core.answer(choice,0),null);
assert.equal(core.answer(choice,1),a);
for(const i of [-1,2,0.5,'1',NaN])assert.throws(()=>core.answer(choice,i),/Pilihan tidak valid/);
assert.throws(()=>core.answer({...choice,p:undefined},2),/Pilihan tidak tersedia/);
// Inject phase steps without changing the core order or consuming a decision.
const timeline = [], stop = {};
const step = name => function*(){ timeline.push(name) };
const round = {
  initialize:()=>timeline.push('init'), setup:step('setup'),
  transition:function*(p){ timeline.push(p) },
  order:()=>[3,0,1,2], live:p=>p!==1, plan:p=>step('plan'+p)(),
  resources:step('draw'), quest:step('quest'), travel:step('travel'),
  encounter:step('encounter'), combat:step('combat'), refresh:step('refresh'),
  before:{2:[step('a'),step('b')]},
  after:{5:[function*(){timeline.push('end');throw stop}]},
  ending:e=>e===stop, resolve:step('resolve')
};
assert.equal(core.runGame(round).next().done,true);
assert.deepEqual(timeline,['init','setup',0,'draw',1,'plan3','plan0','plan2',
  2,'a','b','quest',3,'travel',4,'encounter',5,'combat','end','resolve']);
assert.throws(()=>core.runGame({...round,setup:function*(){throw Error('test')}}).next(),/test/);
console.log('Typed engine modules passed');
