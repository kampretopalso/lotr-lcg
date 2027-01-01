const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`
const run=(it,pick=()=>0)=>{
 let r=it.next(),i=0;
 while(!r.done){let k=pick(r.value);assert(r.value.opts[k]&&++i<200,r.value.title);r=it.next(k)}
 return r.value
};
const tr=coop.test;
function setup13(sc=0,n=2,first=1){
 const seats=[trios[4],trios[5],[3,5,7],[2,8,10]].slice(0,n).map(ids=>newDuoSeat(ids,sc));
 const config={sc,seats,id:'team',first,seed:234,easy:false,detail:false};
 markSession(config,null);tr.init2(config);S.setting=false;
 for(const s of S.players)s.hand=[];
 return config
}
const hero13=i=>heroes().find(by(i));
function solo14(ids=trios[0],sc=0){
 const config=setupRoster({sc,seed:23,easy:false,party:ids,build:'auto'});
 markSession(config,null);init(config);S.setting=false;S.hand=[];return config
}
function inspect14(q){
 if(q.title==='Urutan bayangan'){
  assert(q.opts.every(o=>!o.c&&/^Bayangan [0-9]+$/.test(o.label)));
  assert(!JSON.stringify(q).includes('shadow_summary'))
 }
 return 0
}
function foe14(i,p=0){
 const e=card(i);if(S.players)e.ctrl=p;else e.eng=true;
 S.fight.push(e);return e
}
function find14(q,i){
 const k=q.opts.findIndex(o=>o.c?.i===i);assert(k>=0,q.title+' needs '+C[i].name);return k
}
for(const n of [1,2,3,4]){
 const co=n>1,reset=(sc=0)=>co?setup13(sc,n,n-1):solo14(trios[0],sc);
 const hurtAll=(a,k)=>co?tr.splash2(a,k):splash(a,k);
 const side=(p=0)=>co?S.players[p]:S;
 const put=(i,p=0)=>{const x=co?tr.piece(i,p):card(i);S.team.push(x);return x};
 // No target is still in play at zero HP by the time the owner is prompted.
 reset();
 let a=put(15),b=put(16),h=hero13(0);
 h.a.push(co?tr.piece(56,0):card(56));
 const hits=hurtAll([a,h,b,a],1);
 let q=hits.next().value;assert.equal(q.title,'Urutan buangan');
 assert(!S.team.includes(a)&&!S.team.includes(b));assert.equal(h.d,1);
 if(co)assert.equal(q.p,0);
 q=hits.next(q.opts.findIndex(o=>o.label===a.name)).value;
 assert.equal(side().bin.at(-1),a);assert.equal(side().bin.length,2);
 assert.equal(q.title,'Respons setelah luka serentak');
 assert.equal(q.opts.length,3);assert.equal(hits.next(0).value.title,'Horn of Gondor');
 assert(hits.next(0).done);assert.equal(h.r,2);
 // A dying horn cannot earn resources. Scarred still triggers twice even
 // if the host was removed before another target in the supplied list.
 reset();h=hero13(0);a=put(15);h.d=4;
 h.a.push(co?tr.piece(56,0):card(56),co?tr.piece(137,0):card(137));
 const base=side().threat;
 run(hurtAll([h,a],1),q=>{assert.equal(q.title,'Urutan buangan');return 0});
 assert.equal(side().threat,base+2);assert(side().dead.includes(h));
 // One effect defeats all heroes. No early exit after the first fallen seat.
 reset();const victims=heroes().slice();
 for(const c of victims)c.d=c.hit_points-1;
 try{run(hurtAll(victims,1));assert.fail('expected defeat')}catch(e){if(e!==S.end)throw e}
 assert.equal(S.end.win,false);assert.equal(heroes().length,0);
 assert.equal((S.players||[S]).flatMap(s=>s.dead).length,3*n);
 // Rain of Arrows must not finish the quest before the other kill is resolved.
 reset();S.q=121;S.progress=goal();
 const spawn=foe14(75),orc=foe14(80);spawn.d=spawn.hit_points-1;orc.d=orc.hit_points-1;
 try{run(hurtAll([spawn,orc],1));assert.fail('expected victory')}catch(e){if(e!==S.end)throw e}
 assert(S.end.win&&!enemies().some(x=>x===spawn||x===orc));assert(S.ed.includes(orc));
 // Massing at Night chains. Each card is resolved once, no shuffle on empty.
 reset();let e=foe14(96);e.sh=[card(101)];S.enc=[card(101),card(86)];S.ed=[card(105)];
 let rounds=0;
 run(co?tr.defend(0,e):enemyAttack(e),q=>{if(q.title==='Urutan bayangan')rounds++;return inspect14(q)});
 assert.equal(e.sh.length,3);assert(!S.enc.length&&S.ed.length===1&&S.stage.includes(e));
 assert.equal(S.log.filter(x=>x.msg.startsWith('Bayangan ')||x.msg.startsWith('Bayangan ·')).length,3);
 if(co)assert(rounds);
 // A shadow removes the defender; the next card uses its undefended text.
 reset();a=put(15);e=foe14(87);e.sh=[card(74),card(80)];
 h=hero13(0);h.hit_points=12;
 run(co?tr.defend(0,e):enemyAttack(e),q=>{
  if(q.title==='Bertahan')return find14(q,15);
  if(q.title==='Penerima luka')return find14(q,0);
  return inspect14(q)
 });
 assert.equal(h.d,6);assert(!S.team.includes(a));
 // Choosing the other facedown card first changes the result.
 reset();a=put(15);e=foe14(87);e.sh=[card(74),card(80)];h=hero13(0);h.hit_points=12;
 run(co?tr.defend(0,e):enemyAttack(e),q=>{
  if(q.title==='Bertahan')return find14(q,15);
  if(q.title==='Penerima luka')return find14(q,0);
  if(q.title==='Urutan bayangan'){inspect14(q);if(co)assert.equal(q.p,n-1);return 1}
  return 0
 });
 assert.equal(h.d,4);
 // Two Riders interrupt each other. Parent's +1 is not lost or applied to them.
 reset();e=foe14(87);e.sh=[card(80)];S.enc=[card(92),card(92),card(86)];
 let guards=0;
 const fight=q=>{
  if(q.title==='Bertahan')return find14(q,[0,1,co?6:2][guards++]);
  if(q.title==='Pilih musuh')return q.opts.length-1;
  return inspect14(q)
 };
 run(co?tr.combat2():combat(),fight);
 assert.equal(guards,3);assert.equal(hero13(0).d,1);
 assert.deepEqual(S.enc.map(c=>c.i),[92,92]);assert.deepEqual(S.ed.map(c=>c.i).sort(),[80,86]);
 // Cancel Massing. No extra cards, no Nazgûl discard on a canceled or blank shadow.
 if(co)reset();else solo14(trios[4]);
 e=foe14(109);e.sh=[card(101),card(86)];S.enc=[card(80)];
 side().hand.push(co?tr.piece(62,0):card(62));hero13(6).r=1;
 run(co?tr.defend(0,e):enemyAttack(e),q=>{
  assert.notEqual(q.title,e.name);
  if(q.title==='Bertahan')return find14(q,0);
  return inspect14(q)
 });
 assert.equal(S.enc.length,1);assert.equal(S.team.length,3*n);assert.equal(hero13(6).r,0);
 assert.equal(hero13(0).d,atk(e)-def(hero13(0)));
 // Every delayed effect is distinct, even if its printed name is identical.
 reset(3);S.stage=[];S.fight=[];e=foe14(87);e.sh=[card(O.runners)];
 S.enc=[card(O.runners),card(O.gate),card(O.gate)];guards=0;
 run(co?tr.combat2():combat(),fight);
 assert.equal(guards,3);assert.equal(S.enc.length,0);
 assert.deepEqual(S.ed.map(c=>c.i),[O.runners,O.runners,O.gate,O.gate]);
 // Goblin Runners on successive attacks must replace the previous shadow.
 reset(3);S.stage=[];S.fight=[];e=foe14(87);
 S.enc=[card(O.runners),card(O.runners),card(O.speed)];guards=0;
 run(co?tr.combat2():combat(),fight);
 assert.equal(guards,3);assert(S.stage.includes(e));assert.equal(S.ed.length,3);
 // Simultaneous return and additional attack in either order.
 for(let k of [0,1]){
  reset(3);S.stage=[];S.fight=[];e=foe14(87);e.sh=[card(O.speed)];
  S.enc=[card(O.runners),card(O.gate)];guards=0;let chose=false;
  run(co?tr.combat2():combat(),q=>{
   if(q.title==='Sesudah serangan'){chose=true;if(co)assert.equal(q.p,n-1);return k}
   return fight(q)
  });
  assert(chose&&S.stage.includes(e));assert.equal(guards,2);assert.equal(hero13(0).d,1);
  assert.equal(hero13(1).d,1)
 }
 reset(4);e=foe14(80);e.sh=[card(B.mine),card(B.mine)];const before=side().threat;
 run(co?tr.defend(0,e):enemyAttack(e),q=>q.title==='Bertahan'?find14(q,1):inspect14(q));
 assert.equal(hero13(1).d,1);assert.equal(side().threat,before+2);
 // Enter play during the Rider's attack. It must not return if destroyed.
 reset();S.enc=[card(92),card(86)];e=foe14(87);
 const rider=S.enc[0],g=co?tr.piece(72,0):card(72);let entered=false;
 S.cfg.detail=true;
 run(co?tr.combat2():combat(),q=>{
  if((co?S.wolf:S.attacking)===rider&&!entered){
   entered=true;
   run(co?tr.enter2(0,g,'sneak'):enter(g,[],'sneak'),v=>find14(v,92));assert(S.ed.includes(rider))
  }
  if(q.title==='Pilih musuh')return q.opts.length-1;
  return inspect14(q)
 });
 assert(entered&&!S.enc.includes(rider));assert.equal(S.ed.filter(c=>c===rider).length,1);
 // Only resolved shadows require discards, with a fresh check between them.
 reset();e=foe14(109);e.sh=[card(80),card(86),card(80)];a=put(15);b=put(16);
 let lost=0;hero13(0).hit_points=12;
 run(co?tr.defend(0,e):enemyAttack(e),q=>{
  if(q.title==='Bertahan')return find14(q,0);
  if(q.title===e.name)return find14(q,[15,16][lost++]);
  return inspect14(q)
 });
 assert.equal(lost,2);assert.equal(hero13(0).d,atk(e)+2-def(hero13(0)));
 if(co){
  // Sentinel's controller is not the defending player.
  reset();e=foe14(87,1);e.sh=[card(74)];
  run(tr.defend(1,e),q=>{
   if(q.title==='Bertahan')return q.opts.length-1;
   if(q.title==='Bantu dengan Sentinel')return find14(q,0);
   return inspect14(q)
  });
  assert(S.team.every(c=>c.d===(c.ctrl===1?1:0)));
  // Evil Storm must evaluate threat before any seat is eliminated.
  reset(1);S.players.forEach((p,i)=>p.threat=i===1?34:35);
  for(const c of S.team.filter(c=>c.ctrl===0))c.d=c.hit_points-1;
  S.enc=[card(105),card(86)];
  run(tr.reveal2(),q=>q.title==='Eleanor'?1:0);
  assert(side().out&&side().dead.length===3);
  assert(S.team.every(c=>c.d===(c.ctrl===1?0:1)));
 }
 console.log(n+'P · damage, forced triggers, discard, victory/defeat, defender loss, cancellations, Riders, Runners and Mines')
}

`)(assert,mem,localStorage,document,window)
