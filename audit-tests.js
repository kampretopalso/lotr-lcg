// Targeted fixtures, separate from the recorded campaign routes.
const auditFailures=[];let auditCount=0;
function audit(id,fn){
 try{table(3);fn();auditCount++}catch(e){auditFailures.push(id);console.error(id,e.stack?.split('\n').slice(0,5).join(' ')||e)}
}
function soloAudit(d=4){
 init({d,sc:0,seed:123,easy:true});S.hand=[];S.stage=[];S.enc=[];S.setting=false;S.phase=5;
 S.team.forEach(x=>x.r=5)
}
audit('01 slain rider',()=>{
 const w=card(92),e=enemy(87,0),blank=card(90);
 e.sh=[w];S.enc=[blank];s(1).hand.push(piece(51,1));
 run(defend(0,e),[0,1,0,0]);
 assert(!S.enc.includes(w));eq(S.ed.filter(x=>x===w).length,1);assert(S.ed.includes(blank));eq(w.d,0)
});
audit('01 rider waits until end',()=>{
 let w=card(92),e=enemy(87,0),extra=enemy(82,1);
 S.phase=5;S.enc=[w,card(90),card(90),card(90)];
 run(combat2(),Array(40).fill(v=>v.title==='Pilih musuh'?pass(v):0));eq(S.enc[0],w);assert(!S.ed.includes(w));eq(w.sh,[]);eq(w.d,0);assert(!extra.sh.length)
});
audit('02 refresh',()=>{
 let gandalf=put(72,0),beorn=put(45,1);gandalf.temp=true;beorn.boost=true;
 run(refresh2());assert(s(0).hand.includes(gandalf));assert(s(1).deck.includes(beorn));assert(!s(0).bin.includes(gandalf))
});
audit('03 objective ally',()=>{
 S.sc=1;S.campaign=true;let m=put(131,0),e=enemy(87,0),before=s(0).threat;m.t=true;
 run(shadow2(0,e,[],card(106),{}));assert(S.team.includes(m));eq(s(0).threat,before);
 let a=put(12,0);a.t=true;run(shadow2(0,e,[],card(106),{}));assert(s(0).hand.includes(a));m.t=false;
 run(shadow2(0,e,[],card(106),{}));eq(s(0).threat,before+3)
});
audit('03 solo',()=>{
 soloAudit();S.sc=1;let m=card(131);m.t=true;S.team.push(m);run(shadow(enemy(87,0),[],card(106)));assert(S.team.includes(m))
});
audit('04 attack underway',()=>{
 S.cfg.detail=true;S.phase=5;let e=enemy(87,0);e.done=true;s(0).hand=[piece(66,0)];
 run(defend(0,e),[get(66),0,...Array(25).fill(0)]);
 assert(S.stage.includes(e));assert(hero(0).t);eq(S.stage.filter(c=>c===e).length,1)
});
audit('05 Thalin precedes surge',()=>{
 hero(5).q=true;const next=card(90);S.enc=[card(104),next];run(reveal2());assert(S.enc.includes(next));assert(!S.stage.includes(next))
});
for(let solo of [true,false])audit('06 guarded surge '+solo,()=>{
 if(solo)soloAudit(2);
 let o=card(115),first=card(90),replacement=card(87);S.stage.push(o);S.enc=[card(136),first,replacement];
 run(solo?reveal(o):reveal2(o));assert(S.stage.includes(first));eq(o.guard,replacement);assert(hero(7).t)
});
audit('06 & 12 setup priority',()=>{
 S.setting=true;s(0).hand=[piece(64,0)];S.enc=[card(79)];let g=reveal2(),prompt=g.next().value;
 eq(prompt.p,0);eq(prompt.title,C[64].name);eq(g.next(1).value.title,'Eleanor')
});
audit('07 travel cost',()=>{soloAudit();S.stage=[card(77)];run(travel());assert(!S.loc)});
audit('08 one defender',()=>{
 soloAudit();S.together=true;run(enemyAttack(card(92),true));eq(tired().length,1)
});
audit('09 Orc Guard',()=>{
 soloAudit();let e=enemy(138,0);e.backing=card(12);S.hand=[card(66)];run(use(S.hand[0]));assert(S.stage.includes(e));assert(!S.bin.includes(e.backing));
 table(2);e=enemy(138,0);e.backing=piece(12,0);run(use2ForLight());assert(S.stage.includes(e));
 function* use2ForLight(){let c=piece(66,0);s(0).hand.push(c);yield* use2(0,c)}
});
for(let solo of [true,false])audit('10 extra shadow '+solo,()=>{
 if(solo)soloAudit();let e=enemy(96,0);e.sh=[card(101)];S.enc=[card(90)];run(solo?enemyAttack(e):defend(0,e));assert(S.stage.includes(e))
});
audit('11 Valor supply',()=>{
 table(4);S.campaign=true;S.sc=1;run(hurt2(enemy(93,0),20));eq(gear().filter(by(133)).length,4);
 run(leave2(heroes().find(h=>has(h,133))));run(hurt2(enemy(93,0),20));eq(gear().filter(by(133)).length,3)
});
audit('13 decline target',()=>{
 s(1).hand=[piece(46,1)];let g=actions('Aksi','Tes','Lewat',null,true);
 let p=g.next().value;p=g.next(0).value;eq(p.p,1);
 let target=g.next(get(46)(p)).value;p=g.next(pass(target)).value;eq(p.p,1);eq(p.title,'Aksi');
 eq(g.next(0).value.p,2);assert(g.next(0).done)
});
audit('15 playable',()=>{
 assert(coop.reason(1,piece(52,1)));s(1).deck=[];s(2).deck=[];s(0).deck=[];assert(coop.reason(1,piece(37,1)));
 soloAudit(1);S.phase=4;enemy(87,0);assert(reason(card(50)));assert(reason(card(52)));S.phase=5;
 let c=card(50);S.hand=[c];run(use(c));const late=enemy(135,0);assert(blockable().includes(late));eq(blockable().length,1)
});
audit('16 Surge conditional',()=>{eq(C[83].source.keywords,'')});
audit('02 Sneak Attack during refresh',()=>{
 S.cfg.detail=true;S.phase=6;
 const gandalf=piece(72,0);s(0).hand=[piece(24,0),gandalf];
 run(refresh2(),Array(35).fill(v=>{
  if(v.title==='Pemulihan'&&v.p===0&&s(0).hand.some(by(24)))return get(24)(v);
  return 0
 }));
 assert(s(0).bin.some(by(24)));assert(s(0).hand.includes(gandalf));assert(!gandalf.temp)
});
audit('04 solo attack continues',()=>{
 soloAudit();S.cfg.detail=true;let e=enemy(87,0);S.hand=[card(66)];
 run(enemyAttack(e),[get(66)]);assert(S.stage.includes(e));assert(hero(0).t)
});
audit('05 solo Thalin',()=>{
 soloAudit(1);hero(5).q=true;const next=card(90);S.enc=[card(104),next];run(reveal());assert(S.enc.includes(next));assert(!S.stage.includes(next))
});
audit('09 elimination and owner',()=>{
 const e=enemy(138,0),backing=piece(12,0);e.backing=backing;
 threat2(0,50,'Uji');assert(S.stage.includes(e));assert(!s(0).bin.includes(backing));
 run(hurt2(e,1));assert(!S.stage.includes(e));eq(s(0).bin.filter(c=>c===backing).length,1)
});
for(const solo of [true,false])audit('10 no shadow is different from a blank '+solo,()=>{
 if(solo)soloAudit();
 const e=enemy(96,0);run(solo?enemyAttack(e):defend(0,e));assert(S.fight.includes(e))
});
audit('11 captured Mendor',()=>{
 S.sc=2;S.campaign=true;S.cfg.camp={fallen:[],items:[],log:[]};S.mendor=piece(131,0);S.end={win:true};
 eq(coop.summary().reward,true);S.mendor=null;eq(coop.summary().reward,false)
});
audit('13 decline ability',()=>{
 s(0).hand=[piece(72,0)];let g=actions('Aksi','Tes','Lewat',null,true);
 let v=g.next().value;let target=g.next(get(6)(v)).value;v=g.next(pass(target)).value;
 eq(v.p,0);eq(s(0).hand.length,1);assert(!s(0).eowyn)
});
audit('15 draw recipients',()=>{
 s(0).deck=[];const before=s(2).hand.length;cast2(37,1,[v=>{eq(v.opts.map(o=>o.v),[1,2]);return 1}]);eq(s(2).hand.length,before+3)
});
audit('16 named enemies',()=>{eq(C[75].unique,false);eq(C[81].unique,false)});
assert.deepEqual(auditFailures,[]);console.log('Audit v1.1 passed',auditCount);
