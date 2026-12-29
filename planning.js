// All projections below use public board state and the active seat's current
// decision. No generator advances and no new physical card is created.
function questProjection(prompt,candidate=null){
 const choosing=planPrompts.get(prompt)?.panel==='quest';
 const picked=[...(prompt.sel||[])];
 if(choosing&&candidate&&prompt.opts.some(o=>o.c===candidate)){
  const i=picked.indexOf(candidate);
  if(i<0)picked.push(candidate);else picked.splice(i,1)
 }
 return questForecast(picked,choosing)
}
function questOutcome12(q){
 if(q.raise)return '+'+q.raise+' ancaman';
 return !q.delta?'Seimbang':q.loc&&q.stage?'+'+q.loc+' lokasi · +'+q.stage+' misi':q.loc?'+'+q.loc+' lokasi':q.stage?'+'+q.stage+' misi':'Tanpa kemajuan'
}
// Preserve recorded prompt text. Only the displayed decision includes
// the scenario cap after location progress has been assigned.
function decisionText12(prompt){
 if(planPrompts.get(prompt)?.panel!=='result')return prompt.desc;
 const q=questProjection(prompt);
 if(q.delta<=q.loc+q.stage)return prompt.desc;
 return q.force+' tekad melawan '+q.opposition+' ancaman. Selisih '+q.delta+'. '+questOutcome12(q)+'.'
}
function questCondition12(){
 if(S.sc===4)return cavesTask();
 if(S.sc===3)return oathBlocked();
 switch(S.q){
 case 120:return 'Kalahkan Ungoliant’s Spawn untuk menyelesaikan tahap ini.';
 case 121:if(enemies().some(by(75)))return 'Ungoliant’s Spawn masih menghalangi penyelesaian misi.';break;
 case 122:if(enemies().some(by(93)))return 'Kalahkan semua Hill Troll sebelum maju.';break;
 case 124:return 'Tahap ini selesai setelah semua musuh dikalahkan.';
 case 125:if(!held())return 'Klaim sedikitnya satu objektif untuk maju.';break;
 case 126:if(S.lostPrisoner)return 'Tawanan tidak bisa dibebaskan lagi. Ulangi skenario.';
 if(held()<3||S.prison)return 'Bebaskan tawanan dan bawa ketiga objektif untuk maju.';break;
 case 127:if(enemies().some(by(109)))return 'Kalahkan Nazgûl sebelum menyelesaikan misi.';break
 }
 return ''
}
function seatName12(c){return (S.players&&c.ctrl!=null&&(c.matches!=null||S.team.includes(c))?'P'+(c.ctrl+1)+' · ':'')+c.name}
function changeRow12(title,value,style=''){
 return '<div class="change12"><span>'+attr(title)+'</span><b class="'+style+'">'+attr(value)+'</b></div>'
}
const note12=t=>t?'<p class="note12">'+attr(t)+'</p>':'';
function questDetail12(q){
 let out='<div class="balance12"><span>'+icon('star')+' '+q.force+' tekad</span> − <span>'+icon('eye')+' '+q.opposition+' ancaman</span></div>';
 out+=changeRow12(q.choosing?'Perkiraan saat ini':'Hasil saat ini',questOutcome12(q),q.delta<0?'warn12':'gain12');
 if(q.choosing)out+=note12(q.reveal?'Akan dibuka '+q.reveal+' kartu pertemuan, bisa lebih jika ada efek tambahan. Hasil masih bisa berubah.':'Tahap ini melewati pembukaan kartu pertemuan.');
 if(S.loc)out+=changeRow12(S.loc.name,S.loc.p+' → '+(S.loc.p+q.loc)+' / '+S.loc.quest_points+(q.loc&&q.loc+S.loc.p>=S.loc.quest_points?' · Selesai':''));
 if(q.delta>q.loc+q.stage)out+=note12('Selisih tekad '+q.delta+'. Aturan skenario membatasi kemajuan yang bisa ditempatkan menjadi '+(q.loc+q.stage)+'.');
 const condition=questCondition12();
 if(takesProgress()){
  const next=S.progress+q.stage;
  out+=changeRow12(C[S.q].name,S.progress+' → '+next+' / '+goal());
  if(next>=goal()&&!condition)out+=note12((S.q===121||S.q===127||S.q===O.rear?'Misi bisa selesai.':'Bisa maju ke tahap berikutnya.')+(next>goal()?' Kelebihan kemajuan tidak ikut dibawa.':''));
  if(S.q===126&&S.prison&&q.stage)out+=note12('Kemajuan ini membuka pilihan untuk membebaskan tawanan. Ia akan menerima 1 luka dan Nazgûl akan muncul.')
 }
 out+=note12(condition);
 if(q.delta<0){
  for(const t of q.threats)out+=changeRow12(t.p==null?'Ancamanmu':'Ancaman P'+(t.p+1),t.before+' → '+t.after+(t.after>=50?' · Eliminasi':''),'warn12');
  if(S.stage.some(by(108))&&S.stage.some(objective))out+=note12('Dungeon Jailor dapat mengembalikan objektif ke dek pertemuan.')
 }
 out+='<div class="cap">Peserta misi · '+q.team.length+'</div>';
 out+=q.team.map((h,i)=>changeRow12(seatName12(h),q.values[i]+' tekad'+(q.picked.includes(h)?questReady(h)?' · Tetap siap':' · Akan lelah':h.t?' · Lelah':' · Siap'))).join('');
 if(q.picked.some(by(0)))out+=note12('Jika punya 1 bekal saat responsnya, Aragorn bisa siap kembali tanpa keluar dari misi.');
 if(q.picked.some(by(1)))out+=note12('Théodred dapat memberi 1 bekal kepada pahlawan peserta misi.');
 if(q.picked.some(h=>[58,59].includes(h.i)))out+=note12('Kemajuan tambahan dari respons peserta belum dihitung.');
 out+='<div class="cap">Siap membela · '+q.defenders.length+'</div>';
 return out+note12(q.defenders.length?q.defenders.map(seatName12).join(', '):'Belum ada pembela siap. Serangan tanpa pembela bisa melukai pahlawan secara langsung.')
}

// Use the exact payment pool and allocation order of do_pay / pay2.
function actionPrice(c,p){return cardPayment(c,p).cost}
function handPriceTag(c){
 const q=cardPayment(c,duoPlaying?seenBy:null);
 if(q.offer)return q.available>=q.offer.normal?q.offer.reduced+' atau '+q.offer.normal+' bekal':q.offer.reduced+' + buang '+q.offer.discard;
 return q.cost!==q.printed?'Bayar '+q.cost+' bekal':''
}
function paymentRows12(rows){
 let out=rows.map(({h,before,after})=>changeRow12(seatName12(h),before+' → '+after+' bekal',before===after?'':after>before?'gain12':'spent12')).join('');
 const aragorn=rows.find(x=>x.h.i===0&&x.before>0&&x.after===0);
 if(aragorn&&S.phase<=2&&!aragorn.h.q)out+=note12('Bekal terakhir Aragorn terpakai. Ia perlu 1 bekal lagi untuk siap kembali setelah ikut misi.');
 return out
}
function costDetail12(v){
 const {card,cost,enough,variable,canChoose,rows}=v;
 let out=changeRow12(card.sphere==='Neutral'?'Semua bidang':card.sphere,paymentLabel(v));
 if(v.free)return out+note12('Dimainkan tanpa membayar biaya cetak.');
 if(v.offer){
  const {normal,reduced,discard}=v.offer;
  out+=note12('Buang '+discard+' kartu teratas dek untuk membayar '+reduced+' bekal.'+(v.available>=normal?' Jika dilewati, bayar '+normal+' bekal.':' Tanpa membuang kartu, perlu '+normal+' bekal.'));
  if(enough&&v.available>=normal){
   const full=v.fullRows??paymentProjection(card,v.payer,normal).rows;
   return out+note12('Perkiraan otomatis sebelum efek kartu yang dibuang.')+changeRow12('Dengan potongan',reduced+' bekal')+paymentRows12(rows)+changeRow12('Tanpa potongan',normal+' bekal')+paymentRows12(full)
  }
 }
 if(v.discounted)out+=note12('O Lórien! · '+(cost===v.printed?'Biaya minimum 1 bekal.':'Biaya turun dari '+v.printed+' menjadi '+cost+' bekal.')+' Memainkan sekutu ini memakai diskon.');
 if(card.i===D.cache)out+=note12('Biaya cetak 0. Aksi menarik kartu memakai 1 bekal.');
 if(rows.some(r=>r.h.i===E.elrond&&card.type==='Ally'&&!(r.h.matches??match(r.h,card.sphere))))out+=note12('Elrond dapat membayar sekutu dari bidang lain.');
 if(!rows.length)return out+note12('Tidak ada pahlawan dengan ikon bekal yang sesuai.');
 if(v.noTarget)return out+note12('Belum ada sasaran yang sesuai.');
 if(variable)return out+note12((card.i===65?'Biaya mengikuti sekutu yang dipilih.':'Biaya mengikuti jumlah kartu yang dipilih.')+' Minimal '+v.minimum+' bekal. Tersedia '+v.available+' bekal.');
 if(!enough)return out+note12(card.i===50?'Perlu tiga pahlawan dengan bekal Tactics.':'Bekal belum cukup. Tersedia '+v.available+'.');
 if(!cost)return out+note12('Tidak ada bekal yang dipakai. Syarat ikon bidang tetap berlaku.');
 if(canChoose)out+=note12('Perkiraan pembayaran otomatis. Kamu bisa mengatur sumber bekal saat membayar.');
 if(card.i===50)out+=note12('Masing-masing pahlawan membayar satu bekal.');
 return out+paymentRows12(rows)
}
function visibleCards(){
 return engineCore.handView(S,P,duoPlaying?seenBy:0)
}
function handTiles(hand){
 return hand.map((face,index)=>({
  ...rawHero(artIndex(face)),i:face.i,u:face.u,ctrl:face.ctrl,owner:face.owner,sh:[],
  r:face.resources,t:face.exhausted,d:face.damage,p:face.progress,
  handFace:face,index,count:hand.length
 }))
}
function inHand12(c){
 return !!P&&engineCore.inVisibleHand(S,P,duoPlaying?seenBy:0,c.u)
}
function handPlan12(c){
 if(!P||!S)return null;
 return inspectHand(P,duoPlaying?seenBy:0,c.u)
}
function costOnCard12(c,plan=handPlan12(c)){
 if(!prefs.forecast||!plan)return '';
 const {q,reason,targets,players}=plan;
 let out=costDetail12(q);
 if(!reason&&targets?.length){
  const names=targets.slice(0,4).map(h=>duoPlaying&&h.ctrl!=null?'P'+(h.ctrl+1)+' · '+h.name:h.name);
  if(targets.length>4)names.push('+'+(targets.length-4)+' lainnya');
  out+=note12('Sasaran yang bisa dipilih — '+names.join(', ')+'.')
 }
 if(!reason&&duoPlaying&&players?.length)out+=note12('Penerima efek — '+players.map(coop.label).join(', ')+'.');
 return '<section class="payBox12"><div class="cap">'+icon('coin')+' Sumber bekal</div>'+out+'</section>'
}
function gearProjection(ctx,choice){
 const drop=ctx.panel==='drop',h=drop?ctx.host:choice,a=drop?choice:ctx.card;
 const next={...h,a:drop?h.a.filter(x=>x!==a):[...h.a,a]};
 const rows=[];
 function delta(title,f){
  const before=f(h),after=f(next);
  if(before!==after)rows.push({title,before,after})
 }
 if(S.team.includes(h)){
  delta('Tekad',wp);delta('Serangan',x=>atk(x));delta('Pertahanan',def);
  delta('Sisa nyawa',x=>Math.max(0,life(x)));delta('Nyawa maksimum',hp);
  if(a.i===53)delta('Serangan melawan Orc',x=>atk(x,{traits:['Orc'],a:[]}));
  if(a.i===E.nenya)delta('Ikon Lore',x=>match(x,'Lore')?'Ada':'Tidak ada');
  if(a.i===20||a.i===E.vilya)delta('Ikon Spirit',x=>match(x,'Spirit')?'Ada':'Tidak ada');
  if(a.i===19)delta('Sifat Gondor',x=>trait(x,'Gondor')?'Ada':'Tidak ada');
  if(a.i===115)delta('Menyerang dan membela',x=>has(x,115)?'Dilarang':'Boleh');
  if(a.i===79)delta('Biaya siap saat pemulihan',x=>2*count(x,79));
  if(a.i===134)delta('Bekal tiap ronde',x=>1+count(x,134));
 }else if(h.type==='Enemy')delta('Serangan musuh',x=>has(x,32)?'Dicegah':'Diizinkan');
 else if(h.type==='Location')delta('Ancaman lokasi',risk);
 const slots=next.a.filter(restricted).length;
 const fatal=S.team.includes(h)&&life(next)<=0;
 return {h,a,drop,rows,slots,fatal,next}
}
function gearDetail12(ctx,c){
 const g=gearProjection(ctx,c);
 let out=changeRow12(g.drop?'Dilepas dari':'Dipasang pada',seatName12(g.h));
 if(ctx.claim){
  const t=duoPlaying?coop.seat(P.p).threat:S.threat;
  out+=changeRow12('Ancaman saat klaim',t+' → '+(t+2),'warn12');
  if(t>=48)return out+note12('Ancaman mencapai batas eliminasi sebelum objektif terpasang.')
 }
 out+=g.rows.map(r=>changeRow12(r.title,r.before+' → '+r.after,typeof r.after==='number'&&r.after>r.before?'gain12':'')).join('');
 if(g.fatal)out+=note12('Pahlawan akan gugur karena luka mencapai batas nyawa yang baru.');
 if(restricted(g.a)){
  out+=changeRow12('Slot Restricted',g.h.a.filter(restricted).length+' → '+g.slots+' / 2',g.slots>2?'warn12':'');
  if(g.slots>2){
   out+=note12('Batas dua terlampaui. Setelah pemasangan, pilih satu kartu untuk dilepas. Angka di atas masih sementara.');
   for(const old of g.h.a.filter(restricted)){
    if(gearProjection({panel:'drop',host:g.next},old).fatal)out+=changeRow12('Jika melepas '+old.name,g.h.name+' gugur','warn12')
   }
  }
 }
 if(!g.drop)out+=note12(g.a.effect_summary);
 else if(objective(g.a))out+=note12('Objektif kembali ke area ancaman.');
 if(!g.drop&&g.a.i===19)out+=note12('Pemasangan belum memberi bekal. Jika aksinya dipakai, '+g.h.name+' menerima 2 bekal.');
 if(!g.drop&&g.a.i===35)out+=note12(g.h.d?'Saat ini aksinya bisa menyembuhkan '+Math.min(2,g.h.d)+' luka.':'Saat ini pemakai belum terluka.');
 if(g.a.i===70&&g.h===S.loc)out+=note12('Lokasi aktif sudah tidak menyumbang ancaman area.');
 if(ctx.free)out+=note12('Vilya · Pasang tanpa membayar bekal.');
 if(ctx.paid)out+='<div class="cap">Pembayaran</div>'+costDetail12(paymentProjection(g.a,P.p??null));
 if(S.players&&ctx.paid&&S.team.includes(g.h)&&g.h.ctrl!==P.p)out+=note12('P'+(P.p+1)+' membayar. P'+(g.h.ctrl+1)+' mengendalikan perlengkapan yang terpasang.');
 return out
}
function manualRows12(ctx,c){
 return engineCore.manualPayment(ctx.pool,ctx.remaining,ctx.reserved,c)
}
function manualLine12(ctx,c){
 return manualRows12(ctx,c).rows.filter(r=>r.before!==r.after).map(r=>r.h.name+' '+r.before+' → '+r.after).join(' · ')
}
function expense12(ctx,o){
 const {card,host,cost,panel}=ctx;
 if(panel==='manual'){
  const {rows,forced,left}=manualRows12(ctx,o?.c);
  const explanation=forced?'Sisa '+left+' bekal otomatis dibayar oleh '+forced.h.name+', satu-satunya sumber yang tersisa.':o&&left?'Setelah ini, pilih sumber untuk '+left+' bekal lagi.':'';
  return changeRow12('Biaya yang belum dibayar',ctx.remaining+' bekal')+paymentRows12(rows)+note12(explanation)
 }
 if(panel==='gift')return o?.c?paymentRows12([{h:o.c,before:o.c.r,after:o.c.r+1}]):note12('Pilih pahlawan peserta misi yang menerima 1 bekal.');
 if(panel==='fixed')return paymentRows12([{h:host,before:host.r,after:host.r-cost}]);
 if(panel==='variable'&&!o)return costDetail12(paymentProjection(card,P.p??null));
 const n=panel==='variable'?(o.c?.cost??o.v):cost;
 const v=paymentProjection(card,P.p??null,n,o?.c);
 if(panel==='pay'&&o?.c)return changeRow12('Utamakan',o.c.name)+paymentRows12(v.rows);
 return costDetail12(v)
}
function expenseOption12(ctx,o){
 if(ctx.panel==='pay')return o.v!=='manual'&&o.v!==1;
 if(ctx.panel==='variable')return !!o.c||typeof o.v==='number';
 return !!o.c
}
const questPanel12=ctx=>ctx.panel==='quest'||ctx.panel==='result';
const gearPanel12=ctx=>ctx.panel==='equip'||ctx.panel==='drop';
function planLabel12(ctx){
 if(questPanel12(ctx))return 'Pratinjau misi';
 if(gearPanel12(ctx))return ctx.panel==='drop'?'Lepas perlengkapan':'Pasang perlengkapan';
 return 'Pratinjau bekal'
}
function planSummary12(ctx,k=-1){
 const o=P.opts[k],c=o?.c;
 let face=ctx.card,title=face?.name,detail='',value='',hint='Lihat rincian',tone='';
 if(questPanel12(ctx)){
  const q=questProjection(P,c),test=ctx.panel==='quest'&&c;
  title=test?(P.sel.includes(c)?'Tanpa ':'Dengan ')+c.name:q.choosing?'Perkiraan misi':'Hasil misi';
  face=test?c:null;
  detail=icon('star')+' '+q.force+' tekad · '+icon('eye')+' '+q.opposition+' ancaman';
  value=questOutcome12(q);tone=q.delta<0?'warn12':'gain12';
  hint=q.reveal?q.reveal+' kartu menyusul':q.defenders.length+' siap membela';
  if(!q.defenders.length&&q.choosing)detail+=' · Tanpa pembela'
 }else if(gearPanel12(ctx)){
  const dropping=ctx.panel==='drop';
  detail=dropping?'Pilih yang dilepas':'Bandingkan sasaran';
  if(dropping)title=ctx.host.name;
  if(c){
   const g=gearProjection(ctx,c),r=g.rows[0];
   face=c;title=c.name;detail=r?attr(r.title)+' '+r.before+' → '+r.after:g.a.name;
   value=g.fatal?'Akan gugur':g.slots>2?'Lepas 1':dropping?'Dilepas':'Pasang';
   if(g.fatal||g.slots>2)tone='warn12'
  }else value=dropping?'3 / 2 slot':ctx.paid?paymentLabel(cardPayment(ctx.card,P.p)):ctx.claim?'+2 ancaman':ctx.free?'Gratis':'Efek kartu'
 }else{
  const manual=ctx.panel==='manual',gift=ctx.panel==='gift';
  const cost=ctx.cost??(ctx.panel==='variable'?(o?.c?.cost??o?.v??'X'):actionPrice(ctx.card,P.p));
  value=gift?'+1 bekal':manual?ctx.remaining+' tersisa':cost+' bekal';
  if(gift||manual){
   title=gift?'Bekal Théodred':'Pembayaran manual';
   if(manual)detail=c?attr(manualLine12(ctx,c)):'Pilih sumber bekal';
   else detail=c?attr(c.name)+' '+c.r+' → '+(c.r+1):'Pilih penerima'
  }else if(ctx.host)detail=attr(ctx.host.name)+' '+ctx.host.r+' → '+(ctx.host.r-ctx.cost);
  else if(cost==='X')detail='Biaya sesuai pilihan';
  else{
   const paid=paymentProjection(ctx.card,P.p??null,cost,c).rows.filter(r=>r.before!==r.after);
   detail=paid.map(r=>attr(r.h.name)+' −'+(r.before-r.after)).join(' · ')||'Tanpa biaya';
   if(ctx.panel==='pay')hint=c?'Prioritas':'Otomatis'
  }
 }
 return (face?portrait12(face):'<i class="crest12">'+icon('flag')+'</i>')+'<span class="mid12"><b>'+attr(title)+'</b><span>'+detail+'</span></span><span class="tail12"><strong class="'+tone+'">'+attr(value)+'</strong><small>'+hint+'</small></span>'+icon('next')
}
function planStrip12(ctx){
 return '<button type="button" aria-haspopup="dialog" class="strip12 plan12 '+ctx.panel+'12" data-act="plan12" title="'+planLabel12(ctx)+'">'+planSummary12(ctx)+'</button>'
}
function planOptions12(ctx){
 const isQuest=questPanel12(ctx),gear=gearPanel12(ctx);
 let body=isQuest?questDetail12(questProjection(P)):gear?note12(P.desc):expense12(ctx);
 if(!isQuest&&ctx.card&&ctx.panel!=='drop')body=planHeading12(ctx.card)+body;
 let items='';
 if(!['result','fixed','response'].includes(ctx.panel))P.opts.forEach((o,k)=>{
  if(!expenseOption12(ctx,o))return;
  const c=o.c;
  let line='',warning=false;
  if(isQuest){
   const q=questProjection(P,c);
   line=(P.sel.includes(c)?'Lepas':'Kirim')+' · '+q.force+' tekad · '+questOutcome12(q)
  }else if(gear){
   const g=gearProjection(ctx,c),r=g.rows[0];
   line=g.fatal?'Akan gugur':g.slots>2?'Wajib lepas 1 kartu':r?r.title+' '+r.before+' → '+r.after:'Lihat efek kartu';
   warning=g.fatal||g.slots>2
  }else if(ctx.panel==='gift'||ctx.panel==='manual'){
   line=(ctx.panel==='gift'?c.r+' → '+(c.r+1):manualLine12(ctx,c))+' bekal'
  }else {
   const n=ctx.panel==='variable'?(c?.cost??o.v):ctx.cost;
   line=paymentProjection(ctx.card,P.p??null,n,c).rows.filter(r=>r.after!==r.before).map(r=>r.h.name+' −'+(r.before-r.after)).join(' · ')||'Tanpa biaya'
  }
  items+=btn('planChoice-'+k,(c?portrait12(c):'')+'<span>'+attr(o.label)+'<small class="'+(warning?'warn12':'')+'">'+attr(line)+'</small></span>'+icon('next'),'compare12')
 });
 if(items)body+='<div class="cap">Bandingkan pilihan</div>'+items;
 if(ctx.panel==='fixed'||ctx.panel==='response')body+=note12(P.desc);
 popup(planLabel12(ctx),body+btn('close','Kembali ke meja','secondary'),'forecastDialog12 planning12')
}
function planHeading12(c){
 return '<div class="planHead12">'+portrait12(c)+'<b>'+attr(c.name)+'</b></div>'
}
function showPlan12(ctx,k){
 const o=P.opts[k];if(!o)return;
 let body='',verb=o.label;
 if(ctx.panel==='quest'){
  const leaving=P.sel.includes(o.c);
  verb=(leaving?'Tarik dari misi · ':'Pilih · ')+o.c.name;
  body=questDetail12(questProjection(P,o.c))
 }else if(gearPanel12(ctx)){
  body=gearDetail12(ctx,o.c);
  verb=ctx.panel==='drop'?'Lepas '+o.c.name:'Pilih '+o.c.name
 }else{
  body=expense12(ctx,o);
  if(ctx.panel==='manual')verb='Pakai 1 bekal '+o.c.name;
  if(ctx.panel==='pay'&&o.c)verb='Utamakan '+o.c.name;
  if(ctx.panel==='gift')verb='Beri bekal ke '+o.c.name;
  if(ctx.panel==='fixed'||ctx.panel==='response')body+=note12(P.desc)
 }
 const face=['quest','drop'].includes(ctx.panel)?o.c:ctx.card;
 popup(planLabel12(ctx),planHeading12(face)+body+'<div class="buttons12">'+btn('commit12-'+k,attr(verb),'primary')+btn('close','Kembali','secondary')+'</div>','forecastDialog12 planning12')
}
function planInput12(a){
 if(!prefs.forecast||!P||!S||S.end||selecting||duoPlaying&&seenBy!==P.p)return false;
 const ctx=planPrompts.get(P);
 if(ctx&&a==='plan12'){planOptions12(ctx);return true}
 const inspect=a.startsWith('planChoice-');
 const k=inspect?+a.slice(11):optionIndex12(a),o=P.opts[k];
 if(!o)return false;
 if(ctx&&expenseOption12(ctx,o)&&!['fixed','result','response'].includes(ctx.panel)&&(inspect||ctx.panel!=='quest')){
  showPlan12(ctx,k);return true
 }
 // Direct plays from lessons and the adviser can bypass the hand inspector.
 // If there is no payment or targeting prompt, show the cost here instead.
 if(/^(o\d|co-do-|doLesson)/.test(a)&&['action','window'].includes(P.mode)&&o.c&&inHand12(o.c)&&actionPrice(o.c,P.p)>0&&o.c.type!=='Attachment'&&
    !(modal.open&&modal.querySelector('.payBox12'))&&!paymentProjection(o.c,P.p??null).canChoose){
  showPlan12({panel:'direct',card:o.c},k);return true
 }
 return false
}
