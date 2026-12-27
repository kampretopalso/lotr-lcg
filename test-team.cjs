const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`

// Real hands and saves, with both tutorial and free-play decisions.
function arrive(kind,n=4){
 action('v8-home');action('v8-lesson-'+n);
 for(let steps=0;steps<65;steps++){
  if(combatPrompts.get(P)?.kind===kind){
   if(seenBy!==null)action('co-lock');
   assert.equal(seenBy,null);return
  }
  if(seenBy===null)action('co-open');
  action('co-do-'+nextLesson().k)
 }
 throw Error('Missing '+kind)
}
function checkLock(role){
 assert.equal(cache.size,0);assert(!tip.innerHTML&&!modal.innerHTML&&!modal.open);
 assert(app.innerHTML.includes('handoff12')&&app.innerHTML.includes(role));
 assert(!/data-u=|co-do-|strip12|v8-tip|Ikuti ·|undefined|NaN/.test(app.innerHTML));
 assert(!assist12()&&!currentForecast12()&&!advice());
 const before=JSON.stringify([coHist,S,P]);
 action('co-do-0');input12('forecast12');input12('v8-tip');
 assert(before===JSON.stringify([coHist,S,P]));assert(!modal.open);
 const original=P,players=S.players,blocked=new Proxy([],{get(){throw Error('private data')}});
 try{
  P=new Proxy(original,{get(o,k){if(['desc','opts','title','sel','enemy'].includes(k))throw Error(k);return o[k]}});
  if(combatPrompts.has(original))combatPrompts.set(P,combatPrompts.get(original));
  S.players=players.map(s=>({...s,hand:blocked,deck:blocked}));
  assert(handoff12(P.p,null).includes(role))
 }finally{P=original;S.players=players}
}
for(const role of ['sentinel','ranged']){
 const name=role==='sentinel'?'Sentinel':'Ranged';
 arrive(role);
 checkLock(name);
 const file=read8(coopSlot(coConfig)),before=JSON.stringify([coHist,P,S.team]);
 duoLoad(file);checkLock(name);assert(before===JSON.stringify([coHist,P,S.team]));
 action('co-open');const a=assist12(),k=nextLesson().k;
 assert(a.helper&&a.f.seat===2);assert(app.innerHTML.includes(name+' untuk P3'));
 if(role==='ranged'){
  action('co-do-'+k);assert.equal(P.sel.length,1);
  const snapshot=JSON.stringify(P.sel);action('co-lock');checkLock(name);
  duoLoad(read8(coopSlot(coConfig)));checkLock(name);action('co-open');
  assert.equal(snapshot,JSON.stringify(P.sel));
  assert.equal(forecast12(P).hits,4);
  arrive(role);action('co-open')
 }
 const pass=P.opts.findIndex(o=>o.v==null);
 const histLen=coHist.length;
 input12('co-do-'+pass);assert(modal.open&&modal.innerHTML.includes('Lewati dan main bebas'));
 input12('close');assert.equal(coHist.length,histLen);
 input12('co-do-'+pass);input12('v8-free-'+pass);
 assert.equal(coHist.length,histLen+1);assert(coConfig.unguided);
 assert(!S.team.find(by(role==='sentinel'?0:4)).t);
 if(role==='sentinel'){assert.equal(P.title,'Penerima luka');assert.equal(P.p,2);assert.equal(forecast12(P).hits,3)}
 else assert.equal(S.fight.find(by(87)).d,1);
 console.log(name,'handoff, resume, privacy and decline passed')
}
// Deterministic multi-helper cases with the first player at seat 4.
function fixture(){
 action('v8-home');action('v8-lesson-4');
 S.first=3;S.phase=5;S.setting=false;S.cfg.detail=false;
 S.players.forEach(s=>s.hand=[]);S.team.forEach(h=>{h.t=false;h.a=[]});
 const e=coop.test.piece(87,2);e.b.x=1;S.stage=[];S.fight=[e];
 const spear=coop.test.piece(43,3),bow=coop.test.piece(44,3);
 S.team.push(spear,bow);
 return {e,spear,bow,aragorn:S.team.find(by(0)),legolas:S.team.find(by(4)),gimli:S.team.find(by(3))}
}
function step(it,k){
 const r=it.next(k);P=r.value;seenBy=P?.p;return r.done
}
function choose(it,c){const k=P.opts.findIndex(o=>o.c===c);assert(k>=0);return step(it,k)}
function pass(it){const k=P.opts.findIndex(o=>o.v==null);assert(k>=0);return step(it,k)}
{
 const {e,spear,aragorn}=fixture(),it=coop.test.defend(2,e);
 step(it);assert.equal(assist12().next,3);pass(it);
 assert.equal(P.p,3);assert.equal(assist12().next,0);
 coConfig.unguided=true;
 assert.equal(P.opts[advice().k].v,null);
 assert(advice().why.includes('Aragorn'));pass(it);
 assert.equal(P.p,0);assert.equal(assist12().next,undefined);
 assert(choose(it,aragorn));assert(aragorn.t&&!spear.t);assert.equal(aragorn.d,1)
}
{
 const {e,spear,aragorn,gimli}=fixture(),it=coop.test.defend(2,e);
 spear.t=true;aragorn.a=[coop.test.piece(115,0)];
 step(it);assert.equal(assist12().team.length,0);assert.equal(coLabel12(P.opts.at(-1)),'Tanpa pembela');
 pass(it);assert.equal(P.title,'Penerima luka');assert(choose(it,gimli));assert.equal(gimli.d,3)
}
{
 const {e,bow,legolas,gimli}=fixture(),it=coop.test.attackTurn(2);
 step(it);choose(it,e);choose(it,gimli);assert.equal(assist12().next,3);pass(it);
 assert.equal(P.p,3);assert.equal(assist12().next,1);pass(it);
 assert.equal(P.p,1);choose(it,legolas);
 assert.equal(forecast12(P).hits,4);assert(coLabel12(P.opts[0]).includes('Konfirmasi'));
 pass(it);assert(legolas.t&&gimli.t&&!bow.t);assert(!S.fight.includes(e))
}
{
 const {e,bow,legolas,gimli}=fixture(),it=coop.test.attackTurn(2);
 step(it);choose(it,e);choose(it,gimli);pass(it);
 choose(it,bow);pass(it);choose(it,legolas);
 assert.equal(forecast12(P).power,7);assert.equal(forecast12(P).hits,6);
 pass(it);assert(bow.t&&legolas.t&&gimli.t)
}
{
 const {e,bow,legolas}=fixture();S.fight=[];S.stage=[e];e.ctrl=null;
 assert.deepEqual(coop.supporters('ranged',2,e),[]);
 S.stage=[];S.fight=[e];e.ctrl=2;legolas.t=true;S.players[3].out=true;
 assert.deepEqual(coop.supporters('ranged',2,e),[])
}
console.log('Multiple helpers, eligibility, damage and attack order passed')
`)(assert,mem,localStorage,document,window)
