// Public combat forecasts. A prompt carries only the current decision context
// via combatPrompts. Never evaluate an ability, a shadow face, or a hand here.
function forecast12(prompt,candidate=null,remove=false){
 const context=combatPrompts.get(prompt);
 if(!context)return null;
 const {enemy,kind,seat}=context;
 const attack=['attack','quick','ranged'].includes(kind);
 const settled=kind==='damage'||kind==='revealed';
 const selected=prompt.sel||[];
 const member=candidate&&prompt.opts.some(o=>o.c===candidate)&&kind!=='revealed'?candidate:null;
 const team=[...(context.members||[]),...selected.filter(c=>!remove||c!==member)];
 if(member&&!remove&&!settled&&!team.includes(member))team.push(member);
 const power=context.power??(attack?projectedStrike(team,enemy):atk(enemy,undefined,team));
 const armor=context.armor??(attack?attackArmor(enemy,team):sum(team,def));
 const hits=attack?attackHits(enemy,power,team):netHits(power,armor);
 const target=attack?enemy:kind==='damage'?member:team.length===1?team[0]:null;
 const before=target?life(target):null,after=target?Math.max(0,before-hits):null;
 const hidden=!attack&&!settled&&enemy.sh.length>0;
 const excess=!attack&&enemy.i===93&&target?Math.max(0,hits-before):0;
 const result=attack&&cavePillar(enemy)?(after===0?'Perjalanan terbuka':after+' luka lagi'):target&&after===0?(attack?'Musuh kalah':'Gugur'):hits+' luka';
 return {kind,enemy,seat,attack,team,member,settled,power,armor,hits,hidden,target,before,after,excess,result}
}
function currentForecast12(){
 if(!prefs.forecast||!S||S.end||!P||selecting||duoPlaying&&seenBy!==P.p)return null;
 return forecast12(P)
}
function portrait12(c){
 return '<i aria-hidden="true" class="face12 artNo'+artIndex(c)+'">'+(hasImage(c)?'':icon(c.type==='Enemy'?'sword':'shield'))+'</i>'
}
function formula12(f){
 if(f.attack&&!allows(f.enemy,'combatDamage'))return '<span class="math12">'+f.power+' serang · <strong>0 luka</strong> · '+(caveChiefSafe(f.enemy)?'Belum bisa dilukai':'Luka tempur batal')+'</span>';
 return '<span class="math12"><span aria-label="Serangan">'+icon('sword')+' '+f.power+'</span> − <span aria-label="Pertahanan">'+icon('shield')+' '+f.armor+'</span> = <strong>'+f.hits+' luka</strong></span>'
}
function health12(f){
 if(!f.target)return '';
 if(cavePillar(f.target))return '<span class="hp12">'+f.enemy.d+' → '+(f.enemy.d+f.hits)+' / 4 luka</span>';
 return '<span class="hp12'+(f.after===0?' fatal12':'')+'">'+icon('heart')+' '+f.before+' → '+f.after+(f.after===0?' · '+f.result:'')+'</span>'
}
function summary12(f){
 const idle=!f.team.length&&!f.member&&!f.settled;
 const incoming=!f.attack;
 const head=f.member&&!f.settled?f.member.name:f.enemy.name;
 const line=idle?(incoming?icon('sword')+' '+f.power+' serang · Bandingkan pembela':icon('shield')+' '+f.armor+' · '+(cavePillar(f.enemy)?f.enemy.d+'/4 luka':icon('heart')+' '+life(f.enemy))+' · Pilih penyerang'):formula12(f);
 const foot=f.hidden?'Bayangan tertutup':f.kind==='damage'&&!f.member?'Pilih penerima luka':f.kind==='revealed'?'Setelah bayangan':idle?'Pratinjau':f.team.length>1&&!f.attack?'Satu penerima':'Perkiraan';
 return portrait12(f.member||f.enemy)+'<span class="mid12"><b>'+attr(head)+'</b><span>'+line+'</span></span><span class="tail12">'+(!idle?health12(f):'')+'<small>'+foot+'</small></span>'+icon('next')
}
function strip12(){
 const plan=planPrompts.get(P);if(plan)return planStrip12(plan);
 const f=forecast12(P);
 return f?'<button type="button" class="strip12" data-act="forecast12" title="Bandingkan pilihan sebelum memutuskan">'+summary12(f)+'</button>':''
}
function consequence12(f){
 const lines=[];
 if(f.enemy.i===O.spiders&&!f.attack)lines.push('Spiders of Mirkwood mendapat +1 serangan per karakter lelah milik pemain yang dihadapinya. Pembela yang dipilih sudah dihitung.');
 if(troopBonus(f.enemy))lines.push('Goblin Troop memberi musuh ini +1 serangan dan +1 pertahanan karena keduanya menghadapi pemain yang sama.');
 if(f.attack&&cavePillar(f.enemy))lines.push('Pertahanan tiang sama dengan ancamannya. Setelah ada 4 luka, kunjungi lokasi ini lalu tempatkan 2 kemajuan.');
 if(f.attack&&caveChiefSafe(f.enemy))lines.push('Goblin Chieftain tidak bisa dilukai sampai ada sedikitnya 8 kemajuan pada tahap IV.');
 if(f.attack&&f.enemy.b.noCombat)lines.push('Lightless Passage membatalkan luka pertempuran terhadap musuh ini.');
 if(!f.attack&&f.enemy.i===B.troll&&f.before!=null&&f.hits>f.before)lines.push('Great Cave-troll menghapus hingga '+(f.hits-f.before)+' kemajuan karena luka berlebih.');
 if(f.hidden)lines.push('Bayangan masih tertutup. Efeknya bisa mengubah hasil.');
 if(f.kind==='defend'&&f.seat!=null&&coop.supporters('sentinel',f.seat,f.enemy).length)lines.push('Untuk meminta Sentinel, kembali ke meja dan pilih Minta Sentinel.');
 if(f.kind==='sentinel')lines.push('Kamu menentukan apakah akan membela Pemain '+(f.seat+1)+'. Jika setuju, Sentinel milikmu menanggung luka yang lolos.');
 if(f.kind==='ranged')lines.push('Serangan Ranged ditambahkan ke serangan rekan. Pertahanan musuh dikurangi sekali.');
 if(f.excess)lines.push('Hill Troll menaikkan ancaman pemain yang diserang sebesar '+f.excess+' karena luka berlebih.');
 if(!f.attack&&!f.team.length&&f.kind!=='sentinel')lines.push('Tanpa pembela, semua luka dibebankan pada satu pahlawan. Pertahanan pahlawan itu tidak dihitung.');
 if(!f.attack&&f.team.length>1)lines.push('Pertahanan dijumlahkan. Jika ada luka, satu pembela menerima semuanya.');
 if(f.kind==='damage'&&!f.member)lines.push('Pilih siapa yang menerima luka untuk memeriksa sisa nyawanya.');
 if(f.attack&&!f.team.length)lines.push('Pilih minimal satu penyerang untuk melakukan serangan ini.');
 if(!f.settled&&f.team.length){
  const ready=f.team.filter(c=>!c.t);
  if(ready.length)lines.push(ready.map(c=>c.name).join(', ')+' akan lelah.');
  if(f.attack&&f.team.some(h=>h.a.some(a=>a.i===133&&!a.t)))lines.push('Efek pilihan Valor belum dihitung.');
  if(!f.attack&&f.team.some(h=>h.i===43))lines.push('Luka dari respons Gondorian Spearman belum dihitung.');
 }
 return lines.map(t=>'<p>'+attr(t)+'</p>').join('')
}
function detail12(f){
 const side=f.attack?'Serangan':'Pertahanan',owner=c=>duoPlaying&&c.ctrl!=null?'P'+(1+c.ctrl)+' · ':'';
 const rows=f.team.map(c=>'<div>'+portrait12(c)+'<span>'+owner(c)+attr(c.name)+'</span><b>'+icon(f.attack?'sword':'shield')+' '+(f.attack?afterCommit(c,'attack',f.team,f.enemy):def(c))+'</b></div>').join('');
 const hpMax=f.target?hp(f.target):1;
 const meter=f.target?'<div class="vital12"><span>'+attr(f.target.name)+'</span>'+health12(f)+'</div><div class="meter12" style="--left:'+100*f.after/hpMax+'%;--before:'+100*f.before/hpMax+'%"></div>':'';
 return '<div class="duel12">'+portrait12(f.enemy)+'<div><small>'+(f.settled?'Hasil saat ini':'Perkiraan · '+side)+'</small><h3>'+attr(f.enemy.name)+'</h3>'+formula12(f)+'</div></div>'+meter+'<div class="fighters12">'+rows+'</div><div class="notes12">'+consequence12(f)+'</div>'
}
function optionIndex12(a){
 if(!P)return -1;
 if(a==='doLesson'&&!duoPlaying&&tutorialActive())return moves[hist.length];
 let m=/^(?:o|co-do-)(\d+)$/.exec(a);
 if(m)return +m[1];
 m=/^(?:c|co-card-)(\d+)$/.exec(a);
 const c=m&&cache.get(+m[1]);
 return c?optionFor(c):-1
}
function compare12(){
 const f=currentForecast12();if(!f)return;
 let items='';
 if(f.kind!=='revealed')P.opts.forEach((o,k)=>{
  if(!o.c)return;
  const picked=P.mode==='select'&&P.sel?.includes(o.c),next=forecast12(P,o.c,picked);
  items+=btn('look12-'+k,portrait12(o.c)+'<span>'+attr(o.c.name)+'<small>'+(picked?'Jika dilepas · ':'')+(next.attack&&!next.team.length?'Tanpa penyerang':next.hits+' luka'+(f.attack?' pada musuh':''))+'</small></span>'+health12(next),'compare12')
 });
 const intro=f.team.length||f.settled?detail12(f):'<p>'+attr(f.enemy.name)+' · '+(f.attack?def(f.enemy)+' pertahanan · '+life(f.enemy)+' nyawa':f.power+' serangan'+(f.hidden?' · Bayangan tertutup':''))+'</p>';
 popup('Pratinjau pertempuran',intro+(items?'<div class="cap">'+(f.team.length?'Periksa pilihan':'Bandingkan pilihan')+'</div>'+items:'')+btn('close','Kembali ke meja','secondary'),'forecastDialog12')
}
function inspectMove12(k){
 const o=P.opts[k],remove=P.sel?.includes(o.c)&&P.mode==='select';
 const f=forecast12(P,o.c,remove);
 const confirm=remove?'Batalkan pilihan '+o.c.name:o.c?(f.kind==='damage'?'Terima luka · ':f.kind==='quick'?'Serang · ':f.attack?'Pilih · ':P.mode==='select'?'Pilih · ':'Bela · ')+o.c.name:o.label;
 const warning=remove?'<p>Perkiraan jika '+attr(o.c.name)+' dilepas dari pilihan.</p>':'';
 popup('Pratinjau pertempuran',detail12(f)+warning+'<div class="buttons12">'+btn('commit12-'+k,attr(confirm),'primary')+btn('close','Kembali','secondary')+'</div>','forecastDialog12')
}
// Only intercept direct UI input. Replays, saves and lessons keep the
// original option indices. Changing focus or closing this dialog is free.
function input12(a){
 if(a==='forecast12')return compare12();
 if(a.startsWith('commit12-')){
  const k=+a.slice(9);
  if(!modal.open||!P?.opts[k]||duoPlaying&&seenBy!==P.p)return;
  modal.close();return action(duoPlaying?'co-do-'+k:'o'+k)
 }
 if(planInput12(a))return;
 const f=currentForecast12();
 if(f){
  if(a.startsWith('look12-'))return inspectMove12(+a.slice(7));
  const k=optionIndex12(a),o=P.opts[k];
  if(o&&P.mode==='target'&&(o.c||!duoPlaying&&f.kind==='defend'&&!f.team.length))return inspectMove12(k)
 }
 return action(a)
}
function highlightForecast12(node){
 const strip=app.querySelector('.strip12');
 if(!strip||modal.open||!prefs.forecast||!P||S?.end||selecting||duoPlaying&&seenBy!==P.p)return;
 const a=node?.closest?.('[data-act]')?.dataset.act||'';
 const ctx=planPrompts.get(P);
 if(ctx){strip.innerHTML=planSummary12(ctx,optionIndex12(a));return}
 if(!currentForecast12())return;
 const c=P.opts[optionIndex12(a)]?.c;
 strip.innerHTML=summary12(forecast12(P,c))
}
for(const name of ['pointerover','focusin'])app.addEventListener(name,e=>{
 if(e.pointerType!=='touch'&&e.target.closest?.('.card,.coChoices button'))highlightForecast12(e.target)
});
for(const name of ['pointerout','focusout'])app.addEventListener(name,e=>{
 const el=e.target.closest?.('.card,.coChoices button');
 if(el&&!el.contains(e.relatedTarget))highlightForecast12(null)
});
