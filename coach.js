
function plain(s){
 if(C.some(c=>s===c.effect_summary||s===c.shadow_summary))return s||'';
 if(!s)return '';
 const terms=[['when revealed','saat dibuka'],['staging area','area ancaman'],['active location','lokasi aktif'],['encounter deck','dek pertemuan'],['shadow card','kartu bayangan'],['shadow effect','efek bayangan'],['discard pile','tumpukan buangan'],['in play','di meja'],['dari play','dari meja'],['ke play','ke meja'],['masuk play','masuk meja'],['meninggalkan play','meninggalkan meja'],['first player','pemain pertama'],['tiap pemain','kamu'],['pemain bertahan','kamu'],['menjadi prisoner','menjadi tawanan'],['prisoner','tawanan'],['player','pemain'],['resource token','penanda bekal'],['resource','bekal'],['pool-nya','persediaannya'],['poolnya','persediaannya'],['willpower','tekad'],['WP','tekad'],['threat','ancaman'],['attack-nya','serangannya'],['defense','pertahanan'],['attack','serangan'],['ATK','serangan'],['DEF','pertahanan'],['damage','luka'],['HP','nyawa'],['progress','kemajuan'],['character','karakter'],['hero','pahlawan'],['enemy','musuh'],['ally','sekutu'],['event','peristiwa'],['attachment','perlengkapan'],['location','lokasi'],['engagement check','pemeriksaan pertemuan'],['di-engage','dihadapi'],['engaged','terlibat'],['engage','berhadapan'],['quest','misi'],['phase','fase'],['round','ronde'],['commit','bergabung'],['undefended','tanpa pembela'],['defender','pembela'],['menjadi ready','menjadi siap'],['me-ready','menyiapkan'],['di-ready','disiapkan'],['ready','siap'],['exhausted','lelah'],['meng-exhaust','melelahkan'],['exhaust','lelahkan'],['draw','tarik'],['response','respons'],['action','aksi'],['travel','perjalanan'],['deck','dek'],['stage','tahap'],['objective','objektif'],['surge','buka satu kartu tambahan']];
 for(let [from,to] of terms)s=s.replace(new RegExp('\\b'+from+'\\b','gi'),t=>t[0]===t[0].toUpperCase()?to[0].toUpperCase()+to.slice(1):to);
 return s.replaceAll('Sneak Serangan','Sneak Attack').replaceAll('Quick Serangan','Quick Strike').replaceAll('Aksi dengan lelahkan','Lelahkan kartu ini untuk memakai aksi').replaceAll('Lelahkan kartu ini untuk memakai aksi kartu ini','Lelahkan kartu ini').replaceAll('menjadi lelahkan','menjadi lelah')
}
// Advice is computed on demand. Keep the exact option index, even for two
// copies of the same card. Never run the game generator to predict an outcome.
function canCoach12(){
 if(!S||S.end||!P?.opts?.length||selecting||inHub||P.mode==='graduated')return false;
 return duoPlaying?seenBy===P.p&&!nextLesson():!tutorialActive()
}
const coachConfig12=()=>duoPlaying?coConfig:cfg;
const coachEnabled12=()=>canCoach12()&&coachConfig12()?.tips12!==false;
function coachButton12(){
 return coachEnabled12()?btn('v8-tip',icon('star')+' Saran langkah',duoPlaying?'tipButton12':'coachbtn'):''
}
function coachSwitch12(){
 return canCoach12()?btn('v8-tips-'+(coachEnabled12()?'off':'on'),icon('book')+(coachEnabled12()?' Matikan petunjuk':' Aktifkan petunjuk'),'choice'):''
}
function lessonChoices12(){
 return '<div class="continue12"><p>Gunakan <b>Saran langkah</b> saat kamu butuh bantuan. Kamu bebas memilih langkah lain dan bisa mengubah petunjuk di menu permainan.</p>'+
 btn('v8-continue-on',icon('star')+' Lanjut dengan petunjuk','primary')+
 btn('v8-continue-off','Main mandiri','choice')+'</div>'
}
function setCoach12(enabled,graduate=false){
 if(graduate){
  if(!S||S.end||!P||inHub||selecting)return;
  if(duoPlaying){
   if(P.mode!=='graduated'||P.p!==seenBy)return
  }else if(!cfg?.lesson||hist.length!==moves.length||!hist.every((v,i)=>moves[i]===v))return
 }else if(!canCoach12())return;
 coachConfig12().tips12=enabled;
 modal.close();
 // The cooperative round report already had one recorded continuation.
 // Keep that index for both choices, so old saves replay unchanged.
 if(duoPlaying&&graduate)return duoAction('do-0');
 if(duoPlaying){duoSave();showDuo()}else{save();paint(false)}
}
function pillarLabel(){
 const c=locations().find(cavePillar);
 return !c?'Cracked Pillar':S.loc===c?c.p+' / 2 kemajuan':c.d>=4?'Kunjungi tiang':c.d+' / 4 luka'
}
function cavesTask(){
 let task='';
 if(S.q===B.dark)task='Kumpulkan 8 kemajuan. Gunakan Cave Torch pada lokasi Dark.';
 if(S.q===B.surprise)task=enemies().length+' musuh × 4 = '+goal()+' kemajuan. Semua ambang menjadi 0 saat fase pertemuan. Kalahkan musuh lain untuk menurunkan target.';
 if(S.q===B.chasm)task='Buka satu kartu tambahan saat misi. '+(cavePillar(S.loc)?'Selesaikan 2 kemajuan di Cracked Pillar.':pillarLabel()==='Kunjungi tiang'?'Kunjungi Cracked Pillar pada fase perjalanan.':'Pemain pertama dapat menyerang Cracked Pillar saat pertempuran. Kumpulkan 4 luka untuk bepergian ke sana.');
 if(S.q===B.keepers)task=(S.progress>=8?'Goblin Chieftain dapat dilukai.':'Goblin Chieftain tidak bisa dilukai sampai ada 8 kemajuan.')+' Kalahkan dia dan penuhi target untuk menang.';
 if(S.cave?.lost)task+=' Lost in the Dark mencegah kemajuan misi selama fase ini.';
 if(Number.isFinite(caveStageCap()))task+=' Collapsed Mine membatasi tambahan kemajuan misi menjadi '+caveStageCap()+' lagi ronde ini.';
 return task
}
function stageLabel(){
 if(S.sc===4)return S.q===B.chasm?'III · Cracked Pillar':S.q===B.surprise?enemies().length+' musuh × 4':S.q===B.keepers?(S.progress<8?'Chieftain tak bisa dilukai':'Serang Chieftain'):'Nibin-Dûm';
 if(S.sc===3&&darkChapter(S.cfg?.camp,S.sc))return 'Bab '+chapterNo(S.cfg.camp,S.sc)+' · '+S.paths.tokens+' token';
 if(S.sc===3&&oathBlocked())return S.q===O.forest?'Jelajahi Goblin Trail':'Kalahkan Goblin Troop';
 return scenarios[S.sc]
}
function oathObjective(){
 if(S.sc===4){
  const t=caveTorch(),owner=heroes().find(h=>has(h,B.torch));
  return '<div class="cap">Nibin-Dûm · '+(S.q===B.chasm?pillarLabel():S.progress+' / '+goal())+'</div>'+note12(cavesTask())+
   changeRow12('Cave Torch',t?seatName12(owner)+' · '+(t.t?'Lelah':'Siap'):'Tidak terpasang')
 }
 if(S.sc!==3)return '';
 const task=oathBlocked()||(S.q===O.raid?'Mulai dari tepi hutan. Kumpulkan 9 kemajuan.':'Syarat tambahan terpenuhi. Kumpulkan sisa kemajuan misi.');
 return '<div class="cap">The Oath · '+S.progress+' / '+goal()+'</div>'+note12(task)+
 (S.paths?note12(S.paths.tokens+' token akhir ronde. '+(S.paths.tokens>=6?'Guilty Conscience ikut ke gua.':'Mulai 6 token, Guilty Conscience ikut ke gua.')):'')+
 (S.loc?.i===O.eaves?note12('The Eaves of Mirkwood aktif. Efek pertemuan dan bayangan tidak bisa dibatalkan.'):'')
}
function scenarioNotes12(){
 if(S.sc===3||S.sc===4)return oathObjective();
 if(S.sc===1){
  const troll=S.stage.find(by(93));
  if(!troll)return '';
  const threshold=troll.engagement_cost;
  return '<div class="cap">Hill Troll · Ambang '+threshold+'</div>'+
   (S.players?coop.order():[null]).map(p=>{
    const n=p==null?S.threat:coop.seat(p).threat;
    return changeRow12(p==null?'Ancamanmu':'P'+(p+1),n+(n>=threshold?' · Ambang tercapai':' · Kurang '+(threshold-n)),n>=threshold?'warn12':'')
   }).join('')+note12(S.q===123?'Pada tahap ini hanya ada pertemuan sukarela.':'Saat pemeriksaan, musuh bisa mendekat jika ancaman mencapai ambang. Pemain pertama diperiksa lebih dulu.')
 }
 if(S.sc!==2||S.setting)return '';
 const objectives=S.stage.filter(objective);
 let text='<div class="cap">Dol Guldur · '+held()+' / 3 objektif dibawa</div>';
 for(const o of objectives)text+=changeRow12(o.name,o.guard?'Dijaga '+o.guard.name:'Bebas · +2 ancaman',o.guard?'':'gain12');
 for(const h of heroes())for(const a of h.a.filter(objective))text+=changeRow12(a.name,seatName12(h));
 return text+note12(questCondition12())
}
function advise(){
 const tip=advice();if(!tip)return;
 const {k,why,impact}=tip,o=P.opts[k];
 const label=duoPlaying?coLabel12(o):o.label;
 const name=tip.name||label;
 const head='<div class="tipHead12">'+(o.c?portrait12(o.c):icon('star'))+'<div><small>Ronde '+S.round+' · '+attr(P.title)+'</small><h3>'+attr(name)+'</h3></div></div>';
 const body=head+'<div class="cap">Alasan</div><p>'+attr(why)+'</p><div class="cap">Dampak</div><p>'+attr(impact)+'</p>'+scenarioNotes12();
 popup('Saran langkah',body+'<div class="buttons12">'+btn('v8-follow-'+k,attr(label)+icon('next'),'primary')+btn('close','Pilih sendiri','secondary')+'</div>'+btn('v8-tips-off','Matikan petunjuk','textAction'),'forecastDialog12 mentor12')
}
function followCoach12(k){
 if(!modal.open||modal.className!=='forecastDialog12 mentor12'||advice()?.k!==k)return;
 modal.close();return input12(duoPlaying?'co-do-'+k:'o'+k)
}
function best12(items,score){
 let choice,high=-Infinity;
 for(const o of items){const x=score(o);if(x>high){high=x;choice=o}}
 return choice
}
function advice(){
 if(!coachEnabled12())return null;
 const p=duoPlaying?P.p:null,seat=p==null?S:coop.seat(p),hand=seat.hand,threat=seat.threat;
 const opts=P.opts,cards=opts.filter(o=>o.c),selected=P.sel||[],unused=cards.filter(o=>!selected.includes(o.c));
 const skip=opts.find(o=>!o.c&&(o.v==null||o.v===false&&o.label==='Lewati')),first=opts[0],ctx=planPrompts.get(P),f=forecast12(P);
 const tip=(o,why,impact,name)=>({k:opts.indexOf(o),why,impact,name});
 const best=(list,score)=>best12(list,o=>score(o.c));
 const own=h=>p==null||h.ctrl===p,fieldCards=cards.filter(o=>!hand.includes(o.c)),playable=cards.filter(o=>hand.includes(o.c));
 const get=(i,list=cards)=>list.find(o=>o.c.i===i);
 const enemiesHere=S.fight.filter(own),troll=S.stage.find(by(93));
 const hasGuard=c=>S.stage.some(o=>objective(o)&&o.guard===c);
 if(P.mode==='target'&&cards.length){
  if(P.title===C[D.song]?.name){
   const o=best(cards,h=>S.phase===2?Number(!!h.q):Number(!h.t));
   return tip(o,'Durin’s Song memperkuat satu pahlawan Dwarf hingga akhir ronde.',o.c.name+' mendapat +2 tekad, +2 serangan dan +2 pertahanan.')
  }
  if([C[38].name,C[39].name].includes(P.title)){
   const o=best(cards,contribution);
   return tip(o,o.c.name+' menyumbang '+contribution(o.c)+' ancaman.','Sumbangannya menjadi 0 hingga akhir fase.')
  }
  if(P.title===C[D.king]?.name){
   const o=best(cards,c=>[D.cache,D.miner].includes(c.i)?0:1);
   return tip(o,'Ambil '+o.c.name+' ke tangan.',cards.length>1?'Kartu lain dibuang dari dek dan bisa memicu respons.':'Ini kartu terakhir di dek.')
  }
 }
 if(S.paths){
  if(P.title==='Pilih Adaptation'){
   const o=best(cards,a=>heroes().some(h=>own(h)&&match(h,a.icon))?0:1);
   return tip(o,'Ikon '+o.c.icon+' memberi pilihan pembayaran untuk kartu bidang itu.',o.c.effect_summary)
  }
  if(P.title==='Shiny Distraction'&&skip)return tip(skip,'Jaga jarak dari batas ancaman 40 untuk Ranger Sense.','Lewati tambahan bekal dan +5 ancaman. Doomed dan Surge tetap berlaku.');
  if(P.title==='Ranger Sense'&&first.v===true)return tip(first,'Kamu bisa memilih kartu yang dibutuhkan.',P.desc);
  if(P.title==='No Time to Waste!'&&first.v===true)return tip(threat>=37?first:opts[1],threat>=37?'Tekan ancaman tim untuk mengejar hadiah.':'Hindari membuka kartu pertemuan ekstra.',threat>=37?'Semua pemain menurunkan ancaman 3. Buka satu kartu tambahan.':'Tarik 1 kartu. Bantuan tetap tercatat.');
  if((P.mode==='action'||P.mode==='window')&&get(M.guilt,fieldCards))return tip(get(M.guilt,fieldCards),'Guilty Conscience menaikkan ancaman 2 tiap akhir ronde.','Bayar 2 bekal dari pembawa untuk membuang beban ini.');
 }
 const lastCoin=v=>v.rows.some(r=>r.h.i===0&&r.before>0&&r.after===0&&!r.h.q&&S.phase<=2);
 const paid=v=>v.rows.filter(r=>r.before!==r.after).map(r=>r.h.name+' '+r.before+' → '+r.after).join(', ');
 const cost=v=>v.offer?paymentLabel(v)+'.':v.variable?'Biaya mengikuti pilihan berikutnya.':v.cost?'Bekal '+paid(v)+'.'+(lastCoin(v)?' Aragorn perlu 1 bekal lagi untuk siap setelah ikut misi.':''):'Tidak memakai bekal.';
 const play=(o,why,effect)=>tip(o,why,cost(paymentProjection(o.c,p))+' '+effect,'Mainkan '+o.c.name);
 if(S.sc===4){
  if(P.title==='Cave Torch'&&cards.length){
   if(cards[0].c.type==='Hero')return tip(best(cards,h=>life(h)),'Utamakan pahlawan yang bisa bertahan lama.','Obor memakai satu slot Restricted. Obor bisa lelah terpisah dari pahlawannya.');
   const o=best(cards,l=>l===S.loc?50:l.i===B.mine?20:l.i===B.paths?15:risk(l));
   return tip(o,'Cave Torch bisa menambah hingga 3 kemajuan pada lokasi Dark.','Obor lelah. Jika kartu pertemuan teratas adalah musuh, ia masuk area ancaman.')
  }
  if(P.title==='Cave Torch'&&typeof first.v==='number')return tip(first,'Gunakan kemajuan yang tersedia sebelum obor lelah.','Tambahkan '+first.v+' kemajuan pada lokasi pilihan.');
  if(P.title===C[B.dark].name&&cards.length)return tip(best(cards,c=>c.i===B.tunnels?8:c.i===B.paths?6:-risk(c)),'Utamakan lokasi yang bisa dijelajahi tim dengan bantuan obor.','Lokasi masuk area ancaman. Pemain berikutnya harus memilih nama berbeda.');
  if(P.title==='Surprise Attack'&&cards.length)return tip(best(cards,e=>-life(e)-def(e)-atk(e)),'Musuh ini relatif mudah disingkirkan.','Setiap musuh menambah 4 pada target misi. Ambang menjadi 0 saat pertemuan.');
  if(P.title==='Pilih lokasi'&&get(B.pillar))return tip(get(B.pillar),'Tiang sudah menerima 4 luka.','Hapus 4 luka untuk bepergian. Setelah 2 kemajuan di lokasi ini, tim masuk tahap IV.');
  if(P.title==='Pilih musuh'&&get(B.pillar))return tip(get(B.pillar),'Tiang ini harus menerima 4 luka agar bisa dikunjungi.','Kerahkan serangan melebihi '+def(get(B.pillar).c)+' pertahanan. Luka yang sudah ada tetap tersimpan.');
  if(P.title==='Pilih musuh'&&skip&&cards.every(o=>!allows(o.c,'combatDamage')))return tip(skip,'Serangan ini tidak bisa melukai sasaran yang tersedia.','Simpan karakter tetap siap.');
  if(P.title==='Hadapi musuh'&&get(B.chief)&&S.q===B.keepers&&S.progress>=12&&!enemiesHere.length)return tip(get(B.chief),'Goblin Chieftain bisa dilukai dan tim memiliki cadangan kemajuan.','Setelah ia menyerang, hapus 4 kemajuan agar ia tetap bisa diserang.');
  if(P.title==='Goblin Chieftain'&&S.q===B.keepers&&S.progress>=12)return tip(first,'Pertahankan Goblin Chieftain di hadapanmu untuk serangan balasan.','Hapus 4 kemajuan. Dengan sisa '+(S.progress-4)+', ia tetap bisa dilukai.');
  if(P.title==='Goblin Chieftain'&&skip)return tip(skip,'Pertahankan kemajuan misi.','Musuh kembali ke area ancaman. Ia bisa dihadapi lagi pada fase pertemuan.');
  if(P.title==='Lost in the Dark')return tip(first,'Jaga peluang menambah kemajuan misi.','Obor lelah dan musuh dari atas dek bisa masuk area ancaman.');
  if(P.title==='Cavern Warg')return tip(first,'Cegah serangan ini tanpa melelahkan pembela.','Obor lelah dan Cavern Warg kembali ke area ancaman.');
 }
 if(P.title==='Tangan awal'){
  const cheap=hand.filter(c=>c.type!=='Event'&&actionPrice(c,p)<=2);
  const combo=hand.some(by(24))&&hand.some(by(72));
  if(!combo&&!cheap.length&&opts[1])return tip(opts[1],'Tidak ada sekutu atau perlengkapan berbiaya 2 atau kurang.','Tukar seluruh tangan satu kali. Kartu pengganti belum diketahui.');
  return tip(first,combo?'Sneak Attack dan Gandalf sudah di tangan.':'Ada '+cheap.length+' sekutu atau perlengkapan murah untuk awal permainan.','Keenam kartu tetap di tangan. Kesempatan menukar tangan awal berakhir.')
 }
 if(ctx?.panel==='quest'){
  const q=questProjection(P);
  const reserve=q.defenders.length<=1&&(enemiesHere.length||S.stage.some(e=>e.type==='Enemy'));
  const gain=h=>questProjection(P,h).force-q.force;
  const active=unused.filter(o=>(!reserve||!able(o.c)||questReady(o.c))&&gain(o.c)>0);
  const pick=best(active,h=>gain(h)*5+(h.i===0&&h.r?4:0)+(h.i===1?2:0)-def(h));
  // Forest locations accumulate quickly in The Oath. Allow for the
  // public number of reveals only, never the identities of hidden cards.
  const margin=q.reveal?(S.sc>=3?3*q.reveal+1:Math.max(2,q.reveal)):0;
  const top=q.force+' tekad menghadapi '+q.opposition+' ancaman.';
  const warning=q.reveal?' '+q.reveal+' kartu pertemuan dijadwalkan dibuka.'+(S.sc===3?' Usahakan selisih sekitar '+margin+' tekad sebagai cadangan.':' Hasil bisa berubah.'):'';
  if(pick&&q.delta<margin){
   const h=pick.c,next=questProjection(P,h);
   return tip(pick,top+' '+h.name+' menambah '+(next.force-q.force)+' tekad.',next.force+' tekad memberi perkiraan '+questOutcome12(next)+'. '+h.name+(questReady(h)?' tetap siap. Tersisa ':' akan lelah. Tersisa ')+next.defenders.length+' pembela siap.'+warning,'Sertakan '+h.name)
  }
  return tip(first,top+(reserve?' Sisakan pembela terakhir.':q.delta>=margin?' Simpan karakter lain untuk bertarung.':' Tidak ada peserta tambahan yang menambah tekad.'),'Perkiraan tim '+questOutcome12(q)+'. '+q.defenders.length+' karakter masih siap membela.'+warning)
 }
 if(ctx?.panel==='gift'&&cards.length){
  const o=best(cards,h=>h.i===0&&h.t&&!h.r?100:-h.r);
  return tip(o,o.c.i===0&&o.c.t?'Aragorn bisa membayar 1 bekal untuk siap tanpa keluar dari misi.':'Théodred dapat memberi bekal kepada pahlawan yang ikut misi.',seatName12(o.c)+' mendapat 1 bekal, dari '+o.c.r+' menjadi '+(o.c.r+1)+'.')
 }
 if(ctx?.panel==='pay'){
  const auto=paymentProjection(ctx.card,p,ctx.cost);
  let choice=first,v=auto;
  if(lastCoin(auto)){
   const alternative=cards.find(o=>!lastCoin(paymentProjection(ctx.card,p,ctx.cost,o.c)));
   if(alternative){choice=alternative;v=paymentProjection(ctx.card,p,ctx.cost,choice.c)}
   else if(opts.some(o=>o.v===1)&&auto.rows.reduce((n,r)=>n+r.before,0)>ctx.cost)return tip(opts.find(o=>o.v===1),'Pembayaran otomatis memakai bekal terakhir Aragorn.','Bayar dari pahlawan lain lebih dulu agar Aragorn bisa siap setelah ikut misi.')
  }
  return tip(choice,ctx.card.name+' memerlukan '+ctx.cost+' bekal.'+(lastCoin(auto)&&!lastCoin(v)?' Sumber ini menyisakan bekal Aragorn.':''),cost(v),choice.c?'Utamakan '+choice.c.name:choice.label)
 }
 if(ctx?.panel==='manual'&&cards.length){
  const {rows}=manualRows12(ctx);
  const available=h=>rows.find(r=>r.h===h).before;
  const o=best(cards,h=>available(h)-(h.i===0?100:0));
  return tip(o,'Masih perlu '+ctx.remaining+' bekal untuk '+ctx.card.name+'. Dahulukan sumber yang paling banyak di luar Aragorn.',manualLine12(ctx,o.c)+' bekal. Jika hanya ada satu sumber tersisa, sisanya dibayar otomatis.')
 }
 if(ctx?.panel==='variable'){
  const o=best(cards,h=>wp(h)+def(h)+atk(h))||first,n=o.c?.cost??o.v;
  return tip(o,o.c?'Sekutu ini bisa kembali ke meja dengan biaya sesuai nilainya.':'Melihat satu kartu menghemat bekal untuk aksi berikutnya.',cost(paymentProjection(ctx.card,p,n)))
 }
 if(ctx?.panel==='fixed'){
  const h=ctx.host,o=best(cards,c=>c.d*3-life(c))||first;
  return tip(o,h.i===10&&ctx.card.i===10?'Pulihkan satu luka pada karakter yang terluka.':h.name+' bisa siap untuk bertindak lagi.',h.name+' membayar '+ctx.cost+' bekal dan menyisakan '+(h.r-ctx.cost)+'.'+(ctx.card.i===0?' Tekadnya tetap dihitung dalam misi.':''))
 }
 if(gearPanel12(ctx||{})&&cards.length){
  const a=ctx.card;
  const avoid=ctx.claim&&(threat>=48||a.i===116&&threat>=46);
  if(avoid&&skip)return tip(skip,'Ancamanmu sudah '+threat+'. Klaim menambah 2.'+(a.i===116?' Dungeon Torch juga menambah 2 saat pemulihan.':''),'Objektif tetap di area ancaman. Turunkan ancaman sebelum mencoba lagi.');
  const choice=best12(cards,o=>{
   const g=gearProjection(ctx,o.c),h=g.h;
   if(g.drop)return g.fatal?-1000:objective(o.c)?-500:-g.rows.reduce((n,r)=>n+(typeof r.after==='number'?Math.abs(r.after-r.before):2),0);
   const score=({19:h.i===0?5:2-h.r,20:h.i===0?6:wp(h),32:atk(h),34:-wp(h),35:h.d,53:h.i===4?6:atk(h),54:h.d+def(h),55:trait(h,'Dwarf')?6:atk(h),70:h===S.loc?-1:risk(h),71:atk(h)+wp(h),79:h.r,115:-atk(h)-def(h),117:life(h)})[a.i]??0;
   return score-(g.slots>2?100:0)
  });
  const g=gearProjection(ctx,choice.c);
  const change=g.rows.map(r=>r.title+' '+r.before+' → '+r.after).join(', ');
  if(g.drop)return tip(choice,'Ada tiga kartu Restricted. Batasnya dua per karakter.',(change||'Efek '+g.a.name+' berhenti berlaku')+'.'+(g.fatal?' Pemakai akan gugur.':'')+(objective(g.a)?' Objektif kembali ke area ancaman.':''),'Lepas '+g.a.name);
  const warning=g.slots>2?' Satu perlengkapan Restricted harus dilepas.':'';
  const why=a.i===19&&g.h.i===0?'Aragorn membutuhkan 1 bekal untuk siap lagi setelah ikut misi. Steward of Gondor bisa memberinya 2 bekal setiap ronde.':a.i===20&&g.h.i===0?'Selain tambahan tekad, Aragorn mendapat ikon Spirit sehingga bisa membayar kartu Spirit.':a.i===55&&trait(g.h,'Dwarf')?'Sebagai Dwarf, '+g.h.name+' mendapat +2 serangan dari kapak ini.':a.i===32?'Dari sasaran yang tersedia, musuh ini memiliki serangan tertinggi.':a.i===115?'Pilih pembawa yang tidak terlalu dibutuhkan untuk menyerang atau membela.':a.i===117?'Utamakan pembawa dengan sisa nyawa tinggi karena kunci ini melukai pembawanya.':a.name+' dapat dipasang pada '+seatName12(g.h)+'.'+(restricted(a)&&g.slots<=2?' Masih ada slot Restricted.':'');
  return tip(choice,why,
   (change?change+'.':a.effect_summary||P.desc)+(ctx.claim?' Ancamanmu '+threat+' → '+(threat+2)+'. '+(a.i===116?'Saat pemulihan, ancaman naik 2 lagi.':a.i===117?'Saat pemulihan, pembawa menerima 1 luka.':''):'')+warning+(ctx.paid?' '+cost(paymentProjection(a,p)):''),'Pilih '+g.h.name)
 }
 if(f&&f.kind!=='revealed'){
  const e=f.enemy;
  if(f.attack){
   // A second attacker may remove Mirkwood Runner's armor bypass.
   const options=unused.map(o=>({o,next:forecast12(P,o.c)}));
   const choice=best12(options,({next})=>next.hits*100+next.power);
   const o=choice?.o,next=choice?.next;
   if(f.blocked&&skip)return tip(skip,e.name+' tidak dapat menerima luka pertempuran saat ini.','Simpan penyerang untuk sasaran lain.');
   if(f.team.length&&next&&next.hits<=f.hits&&next.armor>f.armor&&f.hits>0)
    return tip(skip||first,'Mirkwood Runner mengabaikan pertahanan saat menyerang sendiri.','Sendiri memberi '+f.hits+' luka. Dengan '+o.c.name+' hanya '+next.hits+' luka.');
   if(o?.c.i===D.dain&&f.team.length&&next.power<=f.power)
    return tip(skip||first,'Dáin yang lelah tidak lagi memperkuat para Dwarf.','Gunakan '+f.power+' serangan yang sudah terkumpul.');
   if(cavePillar(e)){
    if(!o||f.after===0)return tip(skip||first,'Serangan tim saat ini memberi '+f.hits+' luka.',f.after?'Luka tetap tersimpan untuk ronde selanjutnya.':'Tiang bisa dikunjungi pada fase perjalanan.');
    return tip(o,o.c.name+' menambah '+(next.power-f.power)+' serangan terhadap '+next.armor+' pertahanan.','Sasaran perjalanan terbuka setelah 4 luka terkumpul.')
   }
   if(!o||f.after===0||f.kind==='ranged'&&next.power<=f.power)return tip(skip||first,f.after===0?'Serangan sudah cukup untuk mengalahkan '+e.name+'.':'Tidak ada tambahan serangan yang berguna.',f.power+' serangan melawan '+f.armor+' pertahanan memberi '+f.hits+' luka. Karakter yang ikut menyerang akan lelah.');
   return tip(o,e.name+' memiliki '+f.before+' nyawa. '+o.c.name+' menambah '+(next.power-f.power)+' serangan.',next.power+' serangan melawan '+next.armor+' pertahanan menghasilkan '+next.hits+' luka. '+(next.after?'Sisa nyawa musuh '+next.after+'.':'Musuh diperkirakan kalah.')+' Saat menyerang, '+o.c.name+' lelah.',(f.kind==='ranged'?'Bantu dengan ':'Serang dengan ')+o.c.name)
  }
  const support=duoPlaying&&assist12();
  if(support?.guard&&skip&&!f.team.length&&support.remaining.length){
   const safe=h=>life(h)>defenseResult(e,[h]).hits;
   const helper=support.remaining.find(row=>row.cards.some(safe));
   if(helper&&!unused.some(o=>safe(o.c))){
    const h=helper.cards.find(safe);
    return tip(skip,'Tidak ada pembela di pihakmu yang diperkirakan selamat. '+seatName12(h)+' bisa menahan serangan dengan '+def(h)+' pertahanan.',
     'P'+(support.next+1)+' memutuskan berikutnya. Jika semua rekan lewat, satu pahlawan P'+(f.seat+1)+' menanggung seluruh luka. Bayangan bisa mengubah hasil.')
   }
  }
  if(skip&&f.team.length&&f.hits===0)return tip(skip,'Pertahanan '+f.armor+' sudah menahan '+f.power+' serangan.','Simpan karakter lain tetap siap. Bayangan bisa mengubah hasil.');
  const o=best12(unused,o=>{
   const n=forecast12(P,o.c),fatal=n.hits>=life(o.c);
   return (fatal?(o.c.type==='Hero'?-1000:-100):0)-n.hits*10+(f.kind==='damage'?life(o.c):def(o.c)-atk(o.c)*0.2)
  });
  if(o){
   const n=forecast12(P,o.c),hurt=n.hits,target=n.target;
   return tip(o,e.name+' menyerang dengan kekuatan '+n.power+'. '+(f.kind==='damage'?'Pilih penerima dari karakter yang diizinkan.':'Pertahanan menjadi '+n.armor+'.'),
    hurt+' luka'+(target?' pada '+target.name+(n.after?' · sisa '+n.after+' nyawa.':' · akan gugur.'):' untuk satu pembela.')+(n.excess?' Kelebihan luka menambah '+n.excess+' ancaman.':'')+(n.hidden?' Bayangan masih tertutup.':'')+(f.kind==='damage'?'':' Pembela akan lelah.'),(f.kind==='damage'?'Terima luka dengan ':'Bela dengan ')+o.c.name)
  }
  return tip(skip||first,'Tidak ada pembela lain yang tersedia.',(duoPlaying&&!f.team.length?'Rekan dengan Sentinel mungkin bisa membantu. ':'')+'Jika tidak dibela, satu pahlawan menanggung seluruh luka. Bayangan bisa mengubah hasil.')
 }
 if(ctx?.panel==='response'){
  const why=({25:'Sekutu baru saja meninggalkan meja. Tambah pilihan kartu untuk langkah berikutnya.',51:'Manfaatkan pembela yang sudah ditunjuk untuk melukai penyerang.',61:'Dua kemajuan dapat mempercepat penyelesaian lokasi aktif.',62:'Efek bayangan ini dapat dibatalkan sebelum diterapkan.',64:'Batalkan efek Saat Dibuka sebelum memengaruhi meja.'})[ctx.card.i]||P.desc;
  return tip(first,why,cost(paymentProjection(ctx.card,p))+' '+ctx.card.effect_summary)
 }
 if(P.mode==='window'||P.mode==='action'){
  const host=a=>S.team.find(h=>h.a.includes(a));
  if(get(B.torch,fieldCards)&&S.phase===2)return tip(get(B.torch,fieldCards),'Ada lokasi Dark yang dapat dijelajahi.','Obor memberi hingga 3 kemajuan. Musuh di atas dek akan masuk area ancaman dan obor tidak bisa dipakai lagi sebelum siap.');
  const steward=get(19,fieldCards),courage=get(71,fieldCards),heal=get(35,fieldCards);
  if(steward&&host(steward.c)){
   const h=host(steward.c);
   return tip(steward,'Steward of Gondor masih siap. Aksinya tidak melelahkan pahlawan.',seatName12(h)+' memperoleh 2 bekal, dari '+h.r+' menjadi '+(h.r+2)+'. Perlengkapan ini menjadi lelah.','Aktifkan Steward of Gondor')
  }
  if(courage&&host(courage.c))return tip(courage,host(courage.c).name+' sedang lelah.','Unexpected Courage menjadi lelah dan pemakainya siap kembali.');
  if(heal&&host(heal.c))return tip(heal,host(heal.c).name+' punya '+host(heal.c).d+' luka.','Sembuhkan hingga 2 luka dengan melelahkan Self Preservation.');
  const nenya=get(E.nenya,fieldCards),haldir=get(E.haldir,fieldCards),discount=get(E.lorien,fieldCards);
  if(nenya&&questers().some(h=>h.i!==E.galadriel))return tip(nenya,'Galadriel dapat membantu misi dari luar rombongan.','Pilih peserta misi untuk menerima tambahan tekad. Galadriel dan Nenya akan lelah.');
  if(haldir)return tip(haldir,'Belum ada musuh yang menghadapi pemainmu ronde ini.','Haldir bisa menyerang satu musuh di area ancaman atau yang menghadapi rekan. Ia akan lelah.');
  if(discount&&S.phase===1&&playable.some(o=>o.c.type==='Ally'&&trait(o.c,'Silvan')&&o.c.cost>1))return tip(discount,'Ada sekutu Silvan yang dapat dimainkan.','Mainkan sekutu itu setelah O Lórien! agar hemat 1 bekal.');
  const king=get(D.king,fieldCards);
  if(king)return tip(king,'Pilih kartu untuk diambil dari dua kartu teratas dekmu.','Jika tersedia, buang Hidden Cache atau Ered Luin Miner untuk memicu respons.');
  const free=fieldCards.filter(o=>objective(o.c)&&!o.c.guard);
  if(free.length&&threat<48&&((S.q===125&&!held())||S.q===126&&held()<3)&&S.progress>=goal()-2){
   const o=best(free.filter(o=>o.c.i!==116||threat<46),c=>c.i===115?3:c.i===117?2:1);
   if(o)return tip(o,'Objektif ini bebas dari penjaga. Tahap ini memerlukan '+(S.q===125?'satu':'tiga')+' objektif.','Pilih pembawa untuk mengklaim. Ancamanmu naik dari '+threat+' menjadi '+(threat+2)+'.','Klaim '+o.c.name)
  }
  if(troll&&threat>=troll.engagement_cost&&get(60,playable))return play(get(60,playable),'Ancamanmu sudah mencapai ambang Hill Troll.','Pilih penurunan 6 untuk satu pemain atau 2 untuk semua pemain.');
  if(S.phase===1){
   const supply=get(19,playable),stone=get(20,playable);
   if(supply)return play(supply,'Ada '+sum(heroes().filter(own),h=>h.r)+' bekal di pihakmu. Steward of Gondor bisa mengembalikan biaya pemasangannya pada ronde ini dan memberi bekal lagi pada ronde berikutnya.','Aktifkan setelah dipasang untuk memberi pemakainya 2 bekal.');
   if(stone)return play(stone,'Tambahan tekad membantu melawan '+danger()+' ancaman di area.','Pemakai mendapat +2 tekad. Aragorn juga mendapat ikon Spirit.');
   const ally=best(playable.filter(o=>o.c.type==='Ally'),h=>wp(h)*2+def(h)+atk(h)-actionPrice(h,p)+(h.i===15&&locations().length?5:0)-(h.i===72&&hand.some(by(24))&&!enemies().length?9:0));
   if(ally)return play(ally,ally.c.i===15&&locations().length?'Snowbourn Scout dapat menambah 1 kemajuan di lokasi saat masuk.':ally.c.i===72&&enemies().length?'Gandalf bisa langsung memberi 4 luka kepada satu musuh saat masuk.':'Ada '+danger()+' ancaman di area. Sekutu ini bisa membantu misi atau menggantikan pahlawan saat membela.',wp(ally.c)+' tekad, '+atk(ally.c)+' serangan, '+def(ally.c)+' pertahanan.'+(ally.c.i===72?' Gandalf pergi pada akhir ronde.':''));
   const equip=playable.find(o=>o.c.type==='Attachment');
   if(equip)return play(equip,'Ada sasaran yang cocok di meja.',equip.c.effect_summary)
  }
  if(S.phase===2){
   const far=get(13,fieldCards),eowyn=get(6,fieldCards);
   if(far&&(P.title==='Awal misi'||questers().length))return tip(far,'Ada '+(questers().length||ready().length)+' karakter '+(questers().length?'yang ikut misi.':'siap di meja.'),'Faramir lelah. Semua karakter di meja milik '+(duoPlaying?'pemain pilihanmu':'kamu')+' mendapat +1 tekad hingga akhir fase.');
   if(eowyn&&eowyn.c.q&&will()<=danger())return tip(eowyn,will()+' tekad belum mengungguli '+danger()+' ancaman.','Buang satu kartu tangan untuk menambah 1 tekad Éowyn sampai akhir fase.');
   if(ctx?.panel==='result'){
    const q=questProjection(P);
    return tip(first,q.force+' tekad menghadapi '+q.opposition+' ancaman.','Jika tidak ada aksi lain, hasilnya '+questOutcome12(q)+'.'+(q.loc?' Lokasi aktif diisi lebih dahulu.':'')+(q.threats.some(t=>t.after>=50)?' Ada risiko eliminasi.':''))
   }
  }
  if(get(48,playable)&&S.phase===5)return play(get(48,playable),'Ada musuh yang bisa dicegah menyerang.','Pilih satu musuh yang sah untuk menghindari serangannya pada fase ini.');
  if(get(24,playable)&&hand.some(by(72))&&enemies().length&&!S.team.some(by(72)))return play(get(24,playable),'Gandalf ada di tangan dan ada musuh di meja.','Pilih Gandalf untuk memberi 4 luka lewat efek masuk. Ia kembali ke tangan pada akhir fase jika masih di meja.');
  if(f)return tip(first,f.enemy.name+' menyerang dengan kekuatan '+f.power+' melawan '+f.armor+' pertahanan.',f.hits+' luka jika tidak ada perubahan.'+(f.target&&!f.after?' Pembela akan gugur. Periksa aksi penyelamatan sebelum melanjutkan.':''));
  return tip(first,'Kamu punya '+sum(heroes().filter(own),h=>h.r)+' bekal dan '+S.team.filter(h=>own(h)&&able(h)).length+' karakter siap bertarung.','Lewati kesempatan aksi ini. Bekal tersisa tetap tersimpan.'+(troll&&threat>=troll.engagement_cost&&S.q!==123?' Waspadai Hill Troll saat pemeriksaan pertemuan.':''))
 }
 if(S.sc===3){
  if(P.title==='Mirkwood Forest'&&get(O.trail)&&oathBlocked()&&!locations().some(by(O.trail)))
   return tip(get(O.trail),'Tahap II memerlukan Goblin Trail di area kemenangan.','Lokasi ini menambah 3 ancaman. Jelajahi untuk membuka jalan ke tahap III.');
  if(P.title==='Mirkwood Forest'&&cards.length){
   const o=best(cards,c=>c.i===O.eaves?9:c.i===O.gate?8:c.i===O.camp?7:c.i===O.grove?-1:0);
   return tip(o,'Batasi tambahan ancaman dari lokasi Forest.','Tambahkan '+o.c.name+' ke area ancaman. Efek perjalanan menunggu sampai lokasi dipilih.')
  }
  if(P.title==='Pilih lokasi'&&get(O.trail)&&S.q===O.forest&&oathBlocked())
   return tip(get(O.trail),'Kamu perlu menyelesaikan Goblin Trail untuk melewati tahap II.','Buka satu kartu pertemuan sebelum bepergian. Setelah dijelajahi, kamu bisa menambah 6 kemajuan pada misi.');
  if(P.title==='Goblin Trail'&&first.v===true)return tip(first,'Jalur sudah dijelajahi.','Tambahkan 6 kemajuan.'+(S.loc?' Lokasi aktif menyerap kemajuan lebih dulu.':''));
  if(P.title==='Hadapi musuh'&&get(O.troop)&&!enemiesHere.length&&threat<35){
   const party=ready().filter(h=>own(h)&&able(h));
   const guard=party.find(h=>def(h)+life(h)>5||h.type==='Ally');
   if(guard&&sum(party.filter(h=>h!==guard),h=>atk(h,get(O.troop).c))>3)
    return tip(get(O.troop),'Goblin Troop menghalangi kemenangan dan ambangnya belum tercapai.','Siapkan pembela untuk 5 serangan sebelum bayangan. Goblin lain yang menghadapimu ikut menguat.')
  }
  }
 if(S.sc>=3){
  if(P.title==='Eyes in the Dark'&&skip&&threat+cards.length<50)
   return tip(skip,'Kamu masih bisa menanggung kenaikan ancaman tanpa tereliminasi.','Ancamanmu naik '+cards.length+' dan peserta misi tetap di meja.')
 }
 if(cards.length&&(P.title==='Pilih lokasi'||P.title==='The East Bight')&&cards.every(o=>o.c.type==='Location')){
  const o=best(cards,l=>risk(l)*2-(l.quest_points-l.p)+(hasGuard(l)?6:0)+(l.i===90&&tired().length?5:0)-([76,77,85,114].includes(l.i)?4:0));
  if(o){
   const l=o.c,extra=({76:'Lelahkan satu pahlawan.',77:'Buka satu kartu pertemuan tambahan.',85:'Buang dua kartu acak.',90:'Ada kesempatan menyiapkan karakter lelah.',91:'Ada kesempatan menarik dua kartu.',114:'Orc Guard muncul.',[O.eaves]:'Efek pertemuan tidak dapat dibatalkan selama lokasi ini aktif.',[O.grove]:'Setiap pemain membuang satu kartu acak.',[O.gate]:'Pemain pertama boleh menarik dua kartu.',[O.trail]:'Buka kartu pertemuan untuk bepergian ke sini.',[O.camp]:'Buang kartu pertemuan teratas. Musuh masuk ke area ancaman.',[B.dungeon]:'Buka satu kartu pertemuan sebelum bepergian.',[B.passage]:'Lelahkan Cave Torch dan buang kartu pertemuan teratas. Musuh masuk ke area ancaman.'})[l.i];
   return tip(o,(hasGuard(l)?'Lokasi ini menjaga objektif. ':'')+'Ancaman area berkurang '+risk(l)+' saat lokasi ini aktif.','Lokasi menyerap '+(l.quest_points-l.p)+' kemajuan sebelum misi.'+(extra?' '+extra:''))
  }
 }
 if(P.title==='Hadapi musuh'&&skip){
  const auto=cards.filter(o=>effectiveCost(o.c)<=threat&&S.q!==123);
  return tip(skip,'Hindari menarik musuh tambahan secara sukarela.',S.q===123?'Tahap ini melewati pemeriksaan otomatis.':auto.length?auto.map(o=>o.c.name).join(', ')+' masih dapat mendekat saat pemeriksaan.':'Ancamanmu saat ini di bawah ambang musuh yang ditawarkan.')
 }
 if(P.title==='Pilih musuh'&&cards.length){
  const attacks=cards.map(o=>({o,score:attackEstimate(o.c,p)}));
  const {o,score}=best12(attacks,({o:{c:e},score:v})=>v.blocked?-1000:(v.hits>=life(e)?100:0)+(hasGuard(e)?20:0)+atk(e)-life(e)),e=o.c;
  if(skip&&score.blocked)return tip(skip,'Luka pertempuran dicegah.','Simpan penyerang untuk kesempatan berikutnya.');
  if(skip&&!score.hits&&!duoPlaying)return tip(skip,'Serangan saat ini belum menembus pertahanan '+e.name+'.','Akhiri kesempatan menyerang tanpa melelahkan penyerang.');
  return tip(o,(hasGuard(e)?'Musuh ini menjaga objektif. ':'')+e.name+' memiliki '+life(e)+' nyawa.',(score.alone?'Mirkwood Runner sendiri':'Tim kamu')+' memberi '+score.power+' serangan melawan '+score.armor+' pertahanan, menghasilkan '+score.hits+' luka.')
 }
 if(P.title==='Urutan serangan'&&cards.length)return tip(best(cards,atk),'Hadapi serangan terkuat selagi pembela masih siap.','Pilih pembela berikutnya. Efek bayangan bisa mengubah jumlah luka.');
 if(P.title===C[48].name&&cards.some(o=>o.c.type==='Enemy')){
  const o=best(cards,e=>atk(e));
  return tip(o,'Dari sasaran yang tersedia, '+o.c.name+' menyerang dengan kekuatan tertinggi ('+atk(o.c)+').','Feint mencegah serangannya pada fase ini. Musuh tetap di meja.')
 }
 if(P.title===C[15].name&&cards.length){
  const o=best(cards,l=>(l.quest_points-l.p===1?20:0)+(hasGuard(l)?10:0)+risk(l));
  return tip(o,'Snowbourn Scout bisa memberi satu kemajuan langsung pada lokasi.',o.c.name+' naik dari '+o.c.p+' menjadi '+(o.c.p+1)+' / '+o.c.quest_points+'.')
 }
 if(P.title===C[60].name&&!cards.length&&opts.length>1){
  const o=duoPlaying?best12(opts.filter(o=>o.v>=0),o=>coop.seat(o.v).threat):first;
  if(o){
   const n=duoPlaying?coop.seat(o.v).threat:threat;
   return tip(o,'Dahulukan pemain dengan ancaman tertinggi.','Ancaman turun dari '+n+' menjadi '+Math.max(0,n-6)+'.')
  }
 }
 if(P.title===C[24].name&&get(72))return tip(get(72),'Efek masuk Gandalf dapat dipakai sekarang.','Jika masih di meja, ia kembali ke tangan pada akhir fase.');
 if(P.title===C[D.gloin]?.name&&P.desc.includes('Lima Dwarf'))return tip(first,'Kamu mengendalikan sedikitnya lima Dwarf.','Pilih seorang pahlawan untuk menerima 2 bekal.');
 if(P.title==='Gandalf'){
  const lower=opts.find(o=>o.label.includes('ancaman 5'));
  if(lower&&(threat>=45||troll&&threat>=troll.engagement_cost))return tip(lower,'Ancamanmu sudah '+threat+'.','Ancamanmu turun menjadi '+(threat-5)+'. Dua efek Gandalf lainnya tidak dipakai.');
  const o=best(cards.filter(o=>o.c.type==='Enemy'),e=>(life(e)<=4?15:0)+atk(e));
  if(o)return tip(o,o.c.name+' punya '+life(o.c)+' nyawa.','Gandalf memberi 4 luka langsung.'+(life(o.c)<=4?' Musuh ini akan kalah.':''));
  if(lower&&S.loc?.i===86)return tip(lower,'Enchanted Stream menghalangi tarikan kartu.','Ancaman turun menjadi '+Math.max(0,threat-5)+'.');
  if(lower)return tip(first,'Belum ada musuh yang bisa dilukai Gandalf.','Tarik hingga 3 kartu untuk menambah pilihan. Isi dek masih tertutup.')
 }
 if(P.title==='Old Forest Road'&&cards.length)return tip(best(cards,c=>atk(c)+def(c)),'Karakter ini lelah dan dapat membantu pertempuran.','Karakter yang dipilih siap kembali.');
 if(P.title==='Pilih laba-laba'&&get(75)&&S.q===120)return tip(get(75),'Kamu harus mengalahkan Ungoliant’s Spawn untuk menang.','Musuh ini masuk ke area ancaman.');
 if(P.title==='Bebaskan tawanan'&&S.prison){
  const safe=life(S.prison)>1;
  return tip(!safe&&skip?skip:first,S.prison.name+' memiliki '+life(S.prison)+' nyawa.',safe?'Tawanan menerima 1 luka dan Nazgûl muncul.':'Tunda pembebasan agar tawanan tidak gugur akibat 1 luka.')
 }
 if(P.desc==='Pilih pemain yang menerima efek.'&&P.title==='Caught in a Web'){
  const stock=o=>Math.max(0,...heroes().filter(h=>h.ctrl===o.v).map(h=>h.r));
  const o=best12(opts,stock);
  return tip(o,'Pahlawan dengan bekal terbanyak di pihak ini memiliki '+stock(o)+' bekal.','Pemain ini memilih pemakai jaring. Jika lelah, pemakai perlu 2 bekal tambahan untuk siap saat pemulihan.')
 }
 if(P.desc==='Pilih pemain yang menerima efek.'&&P.title==='Faramir'){
  const count=o=>S.team.filter(h=>h.ctrl===o.v&&(questers().length?h.q:!h.t)).length;
  const o=best12(opts,count);
  return tip(o,'Pemain ini memiliki '+count(o)+' karakter yang '+(questers().length?'ikut misi.':'siap.'),'Semua karakternya di meja mendapat +1 tekad sampai akhir fase.')
 }
 if(P.title===C[6].name&&cards.length&&cards.every(o=>hand.includes(o.c)))return tip(best(cards,h=>Number(h.cost)||0),'Pertahankan kartu murah yang lebih cepat dimainkan.','Kartu ini dibuang. Éowyn mendapat +1 tekad sampai akhir fase.');
 if(P.title===C[27].name&&cards.length)return tip(best(cards,h=>h.d),'Dahulukan pahlawan yang paling banyak terluka.','Sembuhkan hingga 2 luka.');
 if(P.title==='Mountains of Mirkwood'&&cards.length){
  const o=best(cards,h=>(paymentProjection(h,p).enough?5:0)+(h.type==='Ally'?2:0)-(Number(actionPrice(h,p))||0));
  return tip(o,'Utamakan kartu berbiaya ringan yang bisa dibayar dengan bidang pahlawanmu.',o.c.name+' masuk ke tangan. Kartu ini belum dimainkan.')
 }
 if(cards.length&&cards.every(o=>S.team.includes(o.c))){
  if(P.title==='Strength of Will'){
   const o=best(cards,h=>-def(h)-atk(h));
   return tip(o,'Simpan karakter Spirit yang lebih kuat untuk menghadapi musuh.',o.c.name+' lelah. Lokasi aktif mendapat hingga 2 kemajuan.')
  }
  if(/dilelahkan|^Lelahkan satu pahlawan/.test(P.desc)){
   const o=best(cards,h=>-def(h)-atk(h)-(h.type==='Hero'?1:0));
   return tip(o,'Sisakan karakter dengan serangan dan pertahanan lebih tinggi untuk pertempuran.',o.c.name+' menjadi lelah. Ia tidak bisa bertarung sampai siap kembali.')
  }
  if(P.title==='Black Forest Bats'){
   const o=best(cards,h=>-wp(h));
   return tip(o,'Pilih peserta dengan kontribusi tekad terkecil.','Tekad tim turun dari '+will()+' menjadi '+(will()-wp(o.c))+'. '+o.c.name+' keluar dari misi.')
  }
  const wounds=({'Goblin Sniper':1,'Dol Guldur Orcs':2,'Hummerhorns':5})[P.title];
  if(wounds){
   const o=best(cards,h=>life(h)-(life(h)<=wounds?(h.type==='Hero'?1000:100):0));
   const left=life(o.c)-wounds;
   return tip(o,left>0?'Sisa nyawa '+o.c.name+' cukup untuk menerima '+wounds+' luka.':'Tak ada sasaran yang dapat bertahan dari '+wounds+' luka.',seatName12(o.c)+' · '+life(o.c)+' → '+Math.max(0,left)+' nyawa.'+(left<=0?' Karakter ini akan gugur.':''))
  }
 }
 if(cards.length&&P.title==='Ambang sama'){
  const o=best(cards,h=>-atk(h));
  return tip(o,'Ambang pertemuan sama. Dahulukan musuh dengan serangan lebih kecil.',P.desc+' '+o.c.name+' memiliki '+atk(o.c)+' serangan.')
 }
 if(P.title==='Urutan bayangan')return tip(first,'Kartu masih tertutup. Mulai dari yang dibagikan lebih dahulu.','Selesaikan efeknya, lalu periksa kembali pembela sebelum membuka kartu selanjutnya.');
 if(P.title==='Urutan buangan')return tip(first,'Urutan dari atas ke bawah tercantum di pilihan pertama.','Pilih nama kartu bila ingin menaruhnya paling atas untuk diambil kembali nanti.');
 if(P.mode==='priority'){
  const preferred=[1,0,4,43,53,59,58].map(i=>opts.find(o=>o.label===C[i].name||o.label.startsWith(C[i].name+' · '))).find(Boolean)||first;
  if(preferred.label===C[1].name)return tip(preferred,'Tentukan penerima bekal sebelum membayar kemampuan lain.','Aragorn bisa memakai bekal itu untuk siap kembali.');
  return tip(preferred,preferred.sub,'Pemain berikutnya yang punya respons mendapat kesempatan. Setelah semua lewat, kesempatan ini berakhir.')
 }
 if(P.title==='Efek akhir ronde'||P.title==='Akhir pertempuran')return tip(first,first.sub,'Semua efek wajib diselesaikan satu per satu. Urutan dipilih oleh pemain pertama.');
 if(P.title==='Respons peserta misi'){
  const gift=opts.find(o=>o.label===C[1].name);
  if(gift)return tip(gift,'Selesaikan pembagian bekal sebelum memakai kemampuan lain.','Théodred dapat memberi 1 bekal kepada satu pahlawan peserta misi.')
 }
 if(P.title==='Dungeon Jailor'&&cards.length&&cards.every(o=>objective(o.c))){
  const o=best(cards,c=>c.guard?10:c.i===116?3:1);
  return tip(o,o.c.guard?'Objektif ini masih dijaga. Pertahankan yang bisa langsung diklaim.':'Pertahankan objektif lain yang lebih aman untuk dibawa.',o.c.name+' dikocok ke dek pertemuan. Kamu perlu menemukannya lagi.')
 }
 if(P.title==='Erebor Hammersmith'&&cards.length)return tip(first,'Ambil kembali perlengkapan yang sudah dibuang.','Kartu kembali ke tangan pemiliknya. Biaya pemasangan tetap berlaku.');
 if(P.title==='Son of Arnor'&&skip)return tip(skip,'Ada '+enemiesHere.length+' musuh di hadapanmu. Pertahankan pembela untuk pertemuan berikutnya.','Tidak menarik musuh dengan efek ini. Pemeriksaan ambang tetap mengikuti tahap misi.');
 if(P.title==='Miner of the Iron Hills'&&skip&&!get(79))return tip(skip,'Tidak ada Caught in a Web dalam pilihan. Beberapa Condition menguntungkan pemakainya.','Perlengkapan yang terpasang tetap di meja.');
 if(P.title==='Miner of the Iron Hills'&&get(79))return tip(get(79),'Jaring mempersulit pemulihan pemakainya.','Lepas kartu ini untuk menghapus biaya siap tambahan dari jaring tersebut.');
 if(cards.length&&/perlengkapan yang (dilepas|dibuang)/i.test(P.desc)){
  const host=a=>S.team.find(h=>h.a.includes(a));
  const o=best(cards,a=>a.i===79?100:host(a)&&gearProjection({panel:'drop',host:host(a)},a).fatal?-1000:objective(a)?-500:-(Number(a.cost)||0));
  const h=host(o.c);
  if(h){
   const g=gearProjection({panel:'drop',host:h},o.c);
   return tip(o,'Utamakan keselamatan pemakai sebelum mempertimbangkan biaya kartu.',seatName12(h)+' kehilangan '+o.c.name+'.'+(g.fatal?' Pemakai akan gugur.':g.rows.map(r=>' '+r.title+' '+r.before+' → '+r.after+'.').join('')))
  }
 }
 if(cards.length&&cards.every(o=>hand.includes(o.c))&&/buang/i.test(P.desc)){
  const o=best(cards,h=>(hand.filter(c=>c.i===h.i).length>1?10:0)+(Number(h.cost)||0));
  return tip(o,'Dahulukan kartu berlebih atau yang mahal untuk dimainkan.',o.c.name+' dibuang dari tangan. Tersisa '+(hand.length-1)+' kartu.'+(P.title===C[6].name?' Éowyn mendapat +1 tekad sampai akhir fase.':''))
 }
 if(!cards.length&&skip&&first!==skip){
  const progressChoice=({'Legolas':2,'Blade of Gondolin':1,'Lórien Guide':1})[P.title];
  if(progressChoice){
   const loc=locationShare(S.loc,progressChoice);
   const m=P.title==='Lórien Guide'||!takesProgress()?0:progressChoice-loc;
   return tip(first,'Respons ini memberi kemajuan tanpa membayar bekal.',(loc?'+'+loc+' di '+S.loc.name+'. ':'')+(m?'+'+m+' di misi.':'')+(!loc&&!m?'Tahap ini tidak menerima kemajuan.':''))
  }
  const effect={
   'Mountains of Mirkwood':['Efek lokasi memberi kesempatan mencari kartu.','Pilih satu dari kartu teratas yang diperlihatkan permainan, lalu dek dikocok kembali.'],
   'Brok Ironfist':['Seorang pahlawan Dwarf baru saja meninggalkan permainan.','Brok masuk ke meja tanpa memakai bekal.'],
   'Glóin':['Glóin selamat setelah menerima luka.','Ia memperoleh 1 bekal per luka yang baru diterima. Luka tetap ada.'],
   'Horn of Gondor':['Kehancuran karakter memicu Horn of Gondor.','Pahlawan pemakai menerima 1 bekal tambahan.'],
   'Northern Tracker':['Lokasi di area ancaman dapat dijelajahi tanpa bepergian.','Tambahkan 1 kemajuan di setiap lokasi di area ancaman.'],
   'Gondorian Spearman':['Pembela bisa melukai musuh sebelum serangan selesai.','Penyerang menerima 1 luka. Jika kalah, serangannya berhenti.'],
   'Forest Gate':['Kesempatan ini hanya tersedia saat bepergian ke sini.','Tarik hingga 2 kartu tanpa membayar bekal.'],
   'Longbeard Orc Slayer':['Ada Orc di meja.','Setiap musuh Orc menerima 1 luka.'],
   'Dark Knowledge':['Periksa risiko sebelum serangan diselesaikan.','Lelahkan perlengkapan untuk melihat kartu bayangan yang ditawarkan.'],
   'Eleanor':['Muslihat ini bisa dibatalkan sebelum efeknya terjadi.','Eleanor lelah. Kartu pengganti belum diketahui dan bisa lebih berbahaya.']
  }[P.title];
  if(effect)return tip(first,...effect)
 }
 // Unranked effects: explain a real alternative without inventing a forecast.
 const why=P.desc||P.title;
 if(skip&&opts.length>1)return tip(skip,why,'Lewati pilihan opsional ini. Efek yang sudah terjadi tetap berlaku.');
 const o=cards.length===opts.length?best(cards,c=>c.hit_points?life(c):0):first;
 return tip(o,opts.length===1?'Hanya ada satu pilihan saat ini.':why,
  (opts.length===1?why+' ':'')+(o.sub||('Pilih “'+o.label+'” untuk melanjutkan '+P.title+'.')) ,o.label)
}
