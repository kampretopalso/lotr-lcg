const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`
function state12(){
 return JSON.stringify([S,P,hist,coHist,Array.from(mem)])
}
function playRound12(count,enabled){
 action('v8-home');action('v8-train');action(count===1?'v8-practice':'v8-lesson-'+count);
 prefs.forecast=enabled;
 let steps=0,previews=0,opened=0;
 while(count===1?hist.length<moves.length:P.mode!=='graduated'){
  assert(++steps<70);
  if(count>1&&seenBy===null){
   assert(!app.innerHTML.includes('strip12'));assert(!modal.innerHTML);
   assert(!currentForecast12());action('co-open')
  }
  const k=count===1?moves[hist.length]:nextLesson().k;
  const f=currentForecast12(),a=count===1?'doLesson':'co-do-'+k;
  const ctx=planPrompts.get(P);
  if(ctx&&enabled){
   const original=state12();
   const closed=S.enc;
   S.enc=new Proxy([],{get(){throw Error('Preview read encounter deck')}});
   try{
    input12('plan12');assert(modal.open);
    assert(!modal.innerHTML.includes('undefined'),ctx.panel);
    input12('close');
    for(const [i,o] of P.opts.entries()){
     assert(!planSummary12(ctx,i).includes('undefined'));
     if(['result','response','fixed'].includes(ctx.panel)||!expenseOption12(ctx,o))continue;
     input12('planChoice-'+i);assert(modal.open);
     assert(!modal.innerHTML.includes('undefined'));assert(modal.innerHTML.includes('commit12-'+i));
     input12('close')
    }
   }finally{S.enc=closed}
   assert.equal(state12(),original);
   if(ctx.panel==='result'){
    const q=questProjection(P);
    assert.equal(q.force,will());assert.equal(q.opposition,danger());assert.equal(q.reveal,0);
    if(count===1)assert.equal(q.stage,2)
   }
   if(ctx.panel==='quest'){
    const q=questProjection(P);
    assert.equal(q.force,will()+sum(P.sel,wp));assert.equal(q.reveal,count);
    for(const h of P.sel)assert(!q.defenders.includes(h))
   }
   if(ctx.panel==='pay'&&count===1){
    const v=paymentProjection(ctx.card,null,ctx.cost);
    assert.deepEqual(v.rows.map(r=>r.after),[2,2,0])
   }
  }
  if(enabled&&P.opts[k].c&&['window','action'].includes(P.mode)&&inHand12(P.opts[k].c)){
   assert(costOnCard12(P.opts[k].c).includes('Sumber bekal'))
  }
  if(f){
   previews++;
   const before=state12();
   input12('forecast12');assert(modal.open);
   assert(!modal.innerHTML.includes('undefined'));input12('close');
   assert.equal(state12(),before);
   const c=P.opts[k].c,trial=forecast12(P,c);
   if(f.kind==='sentinel'&&c?.i===0){assert.equal(trial.hits,1);assert.equal(trial.after,4)}
   if(f.kind==='ranged'&&c?.i===4&&trial.team.some(h=>h.i===3)){
    assert.equal(trial.hits,4);assert.equal(trial.after,0)
   }
   if(count===1&&f.kind==='defend'){
    assert.equal(trial.hits,2);assert.equal(trial.after,2);assert(trial.hidden);
    const old=f.enemy.sh;
    f.enemy.sh=[new Proxy({},{get(){throw Error('Read hidden shadow')}})];
    try{assert.equal(forecast12(P,c).hits,trial.hits);compare12();input12('close')}
    finally{f.enemy.sh=old}
   }
   if(count===1&&f.kind==='revealed'){assert(!trial.hidden);assert.equal(trial.after,2)}
   assert.equal(state12(),before)
  }
  input12(a);
  if(modal.open&&modal.innerHTML.includes('commit12-')){
   assert(enabled);opened++;
   const before=state12();
   input12('close');input12(a);assert.equal(state12(),before);
   input12('commit12-'+k)
  }
 }
 if(enabled){assert(previews>0);assert(opened>0)}
 else assert.equal(opened,0);
 console.log(count,enabled,steps,previews,opened);
 return JSON.stringify([S.team,S.fight,S.stage,S.deck,S.hand,S.players,S.seed,S.threat,S.progress,count===1?hist:coHist])
}
for(const count of [1,2,3,4])assert.equal(playRound12(count,true),playRound12(count,false));
action('v8-home');action('v8-practice');
{
 const a=card(0),d=card(3),m=card(1),plate=card(54),axe=card(55),stone=card(20);
 S.team=[a,d,m];a.r=1;m.r=2;d.r=4;
 const original=state12();
 const gear=(h,c)=>gearProjection({panel:'equip',card:c,paid:true},h);
 assert.equal(wp(gear(a,stone).next),wp(a)+2);assert(match(gear(a,stone).next,'Spirit'));
 assert(!match(gear(m,stone).next,'Spirit'));
 assert.equal(atk(gear(d,axe).next),atk(d)+2);assert.equal(atk(gear(m,axe).next),atk(m)+1);
 assert.equal(hp(gear(d,plate).next),hp(d)+4);
 const v=paymentProjection(stone,null);
 assert.deepEqual(v.rows.map(r=>r.after),[1,0]);assert(v.canChoose);
 assert.equal(state12(),original);
 assert(paymentRows12([{h:a,before:1,after:0}]).includes('Bekal terakhir Aragorn'));
 const manual=expense12({panel:'manual',pool:[a,m],remaining:2},{c:a});
 assert(manual.includes('otomatis dibayar oleh Théodred'));assert(manual.includes('2 → 1 bekal'));
 const pay=do_pay(stone);assert(!pay.next().done);assert(pay.next(0).done);
 assert.deepEqual(v.rows.map(r=>r.h.r),v.rows.map(r=>r.after));
 d.a=[plate,axe];d.d=5;
 assert.equal(gear(d,stone).slots,3);
 assert(gearProjection({panel:'drop',host:d},plate).fatal);
 assert(!gearProjection({panel:'drop',host:d},axe).fatal);
 const loc=card(C.findIndex(c=>c?.type==='Location'&&c.quest_points>=2));
 S.stage=[];S.loc=loc;loc.p=loc.quest_points-1;S.bonus=0;S.progress=0;S.q=118;
 const prompt={opts:[{c:a},{c:m}],sel:[m]};planPrompts.set(prompt,{panel:'quest'});
 let q=questProjection(prompt,a);
 assert.equal(q.loc,1);assert.equal(q.stage,wp(a)+wp(m)-1);
 assert.equal(questProjection(prompt,m).force,0);assert.deepEqual(prompt.sel,[m]);
 assert(progress(q.delta).next().done);assert.equal(S.progress,q.stage);assert(!S.loc);
 S.q=123;assert.equal(questProjection(prompt).reveal,2);
 S.q=124;assert.equal(questProjection(prompt).reveal,0);assert.equal(questProjection(prompt).stage,0);
 const result={desc:'Maju 1 langkah.',opts:[],sel:[m]};planPrompts.set(result,{panel:'result'});
 assert.match(decisionText12(result),/Tanpa kemajuan/);assert.equal(result.desc,'Maju 1 langkah.');
 S.q=120;assert.equal(questProjection(prompt).stage,0);
 S.threat=49;S.bonus=5;
 assert.equal(questProjection(prompt).threats[0].after,53);
 a.ctrl=0;m.ctrl=0;d.ctrl=1;m.r=2;
 assert.deepEqual(paymentProjection(stone,0).rows.map(r=>r.after),[0,1]);
 assert.deepEqual(paymentProjection(stone,0,2,m).rows.map(r=>r.after),[1,0]);
 const tactics=[d,card(4),card(5)];S.team=tactics;
 tactics.forEach((h,i)=>h.r=i+1);
 assert.deepEqual(paymentProjection(card(50),null).rows.map(r=>r.after),[0,1,2]);
 assert(!paymentProjection(stone,null).enough);
 const lore=card(9);S.team=[lore];lore.r=3;
 assert(paymentProjection(card(40),null).variable);
 assert.equal(paymentProjection(card(40),null,2).rows[0].after,1)
}
action('v8-home');action('v8-practice');
const h=card(8),orc12=card(80);
S.stage=[orc12];h.a=[card(53)];S.team.push(h);
function example(context,sel=[],candidate=null){
 const q={sel,opts:[{c:candidate}]};combatPrompts.set(q,context);return forecast12(q,candidate)
}
const rush=example({kind:'quick',enemy:orc12},[],h);
assert.equal(rush.power,h.attack+2);assert.equal(rush.after,0);
const troll=card(93),aragorn=card(0),gimli=card(3);
aragorn.d=4;gimli.a=[card(54)];gimli.d=2;
assert.equal(example({kind:'attack',enemy:troll},[gimli]).power,gimli.attack+2);
const risk12=example({kind:'defend',enemy:troll},[],aragorn);
assert.equal(risk12.after,0);assert.equal(risk12.excess,3);
const both=example({kind:'group',enemy:troll},[aragorn],gimli);
assert.equal(both.armor,def(aragorn)+def(gimli));assert.equal(both.target,null);
const recipient=example({kind:'damage',enemy:troll,power:8,armor:0},[],gimli);
assert.equal(recipient.before,7);assert.equal(recipient.hits,8);assert.equal(recipient.after,0);
assert.equal(example({kind:'defend',enemy:card(80)},[],gimli).hits,0);
console.log('Quest, payment, equipment and combat previews passed, including hidden cards and replay parity.')
`)(assert,mem,localStorage,document,window)
