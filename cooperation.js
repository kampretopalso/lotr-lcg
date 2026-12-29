// Use public state and fixed labels only. Never render the underlying prompt,
// selected cards, hand data, advice, private log entries, or shadow faces.
function turnReason12(){
 const f=combatPrompts.get(P),ctx=planPrompts.get(P);
 const reason=(title,body,symbol='flag')=>({title,body,symbol});
 if(f){
  const enemy=f.enemy.name,actor='P'+(f.seat+1);
  switch(f.kind){
   case 'sentinel':return reason('Sentinel · Bela '+actor,enemy+' menyerang '+actor+' dengan kekuatan '+atk(f.enemy)+'. Kamu boleh membela dengan satu Sentinel atau melewati kesempatan ini.','shield');
   case 'ranged':return reason('Ranged · Bantu '+actor,actor+' menyerang '+enemy+'. Kamu boleh menambahkan penyerang jarak jauh atau melewatkan bantuan.','sword');
   case 'group':case 'defend':return reason('Tentukan pembela',enemy+' menyerang dengan kekuatan '+atk(f.enemy)+'. Tentukan siapa yang akan menahan serangan.','shield');
   case 'attack':return reason('Susun serangan','Pilih penyerang untuk menghadapi '+enemy+'. Pertahanan musuh dihitung satu kali.','sword');
   case 'damage':return reason('Tentukan penerima luka','Selesaikan serangan '+enemy+' dan tentukan siapa yang menerima luka.','heart');
   case 'revealed':return reason('Kesempatan aksi','Periksa hasil serangan '+enemy+' sebelum luka diterapkan.','shield')
  }
 }
 if(P.mode==='hand')return reason('Periksa tangan awal','Lihat enam kartu milikmu. Kamu boleh menukar seluruh tangan satu kali.','cards');
 if(P.mode==='graduated')return reason('Ronde pertama selesai','Bendera berpindah ke P'+(S.first+1)+'. Buka ringkasan dan tentukan cara melanjutkan.');
 if(ctx?.panel==='quest')return reason('Pilih peserta misi','Tim sudah mengumpulkan '+will()+' tekad melawan '+danger()+' ancaman. Tentukan siapa yang ikut dan siapa yang tetap siap.','star');
 if(ctx?.panel==='result')return reason('Periksa hasil misi',will()+' tekad tim melawan '+danger()+' ancaman. Gunakan aksi atau setujui hasilnya.','star');
 if(ctx?.panel==='drop')return reason('Pilih perlengkapan','Batas dua kartu Restricted terlampaui. Pengendali karakter memilih kartu yang dilepas.','shield');
 if(ctx?.panel==='gift')return reason('Bagikan bekal','Pilih satu pahlawan peserta misi yang akan menerima 1 bekal.','coin');
 if(['manual','pay','variable','fixed'].includes(ctx?.panel))return reason('Periksa biaya','Tentukan penggunaan bekal pada giliranmu. Pilihan pembayaran hanya tampil setelah kamu membuka tangan.','coin');
 if(ctx?.panel==='equip')return reason('Tentukan sasaran','Periksa siapa yang bisa menerima kartu ini dan dampaknya sebelum memilih.','shield');
 if(ctx?.panel==='response')return reason('Kesempatan respons','Ada efek yang bisa kamu tanggapi. Buka tangan untuk melihat pilihanmu.','bolt');
 if(S.setting)return reason('Siapkan skenario','Selesaikan pilihan pembukaan untuk tim.');
 if(P.mode==='action'){
  if(P.plan)return reason('Susun pasukan','Gunakan bekalmu untuk memainkan kartu atau lanjutkan giliran.','coin');
  return reason('Kesempatan aksi',S.phase===1?'Rekan sedang menyusun pasukan. Kamu boleh memakai aksi yang tersedia atau lewat.':'Kamu boleh memakai aksi atau lewat sebelum tim melanjutkan fase ini.','bolt')
 }
 if(S.phase===3&&P.title==='Pilih lokasi')return reason('Pilih tujuan tim','Pemain pertama memutuskan apakah tim bepergian ke suatu lokasi.','mount');
 if(S.phase===4&&P.title==='Hadapi musuh')return reason('Pertemuan sukarela','Kamu boleh menarik satu musuh dari area ancaman atau lewat.','eye');
 if(S.phase===5&&P.title==='Pilih musuh')return reason('Pilih sasaran','Tentukan musuh yang akan diserang. Karakter Ranged juga bisa menyerang musuh rekan.','sword');
 if(P.mode==='target')return reason('Pilih sasaran','Efek yang sedang diselesaikan perlu sasaran. Buka tangan dan periksa pilihan yang berpendar.','bolt');
 return reason('Keputusanmu diperlukan','Selesaikan pilihan pada fase '+phases[S.phase]+'. Rincian akan muncul setelah kamu membuka tangan.','cards')
}
function handoff12(p,previous){
 const reason=turnReason12(),again=p===previous;
 const stage=C[S.q],goalText=goal()?S.progress+' / '+goal():'Tujuan khusus';
 const route=previous==null?'Serahkan perangkat kepada':again?'Tangan dikunci untuk':'Pemain '+(previous+1)+' menyerahkan perangkat kepada';
 const seats=S.players.map((player,j)=>'<span class="d'+j+(p===j?' current12':'')+(player.out?' out12':'')+'">'+(S.first===j?icon('flag'):'')+'P'+(j+1)+(player.out?' · Keluar':'')+'</span>').join('');
 return '<main class="passScreen handoff12 d'+p+'"><section class="relay12">'+
 '<div class="relayTop12"><div class="cap">Ronde '+S.round+' · '+(S.setting?'Pembukaan':phases[S.phase])+'</div><div class="seats12" aria-label="Pemain pertama P'+(S.first+1)+'">'+seats+'</div></div>'+
 '<div class="passFaces">'+coConfig.seats[p].ids.map(badge).join('')+'</div>'+
 (resumed12.has(P)?'<div class="loadTag12">Permainan dimuat'+(priorRules()?' · Aturan lama':'')+'</div>':'')+
 '<p class="route12">'+route+'</p><h1 tabindex="-1">Pemain '+(p+1)+'</h1>'+
 '<p class="party12">'+attr(partyNames(coConfig.seats[p].ids))+'</p>'+
 '<div class="purpose12">'+icon(reason.symbol)+'<div><h2>'+attr(reason.title)+'</h2><p>'+attr(reason.body)+'</p></div></div>'+
 '<div class="public12"><span>'+icon('flag')+' '+attr(stage.name)+' · '+goalText+'</span><span>'+icon('eye')+' Ancaman area '+danger()+'</span></div>'+
 '<p class="privacy12">'+icon('cards')+' Semua tangan tertutup. Hanya P'+(p+1)+' yang membuka.</p>'+
 dBtn('open','Buka tangan saya · P'+(p+1)+' '+icon('next'),'primary')+
 '<div class="relayBottom12"><small>'+(coSaved?'Progres tersimpan otomatis':'Penyimpanan gagal')+'</small>'+dBtn('menu','Menu kooperatif')+'</div></section></main>'
}
// Assistance can only be evaluated after the current seat has unlocked.
function assist12(){
 if(!duoPlaying||!P||seenBy!==P.p||S.end)return null;
 const f=combatPrompts.get(P);
 if(!f||!['defend','group','attack','sentinel','ranged'].includes(f.kind))return null;
 const guard=['defend','group','sentinel'].includes(f.kind);
 const helper=['sentinel','ranged'].includes(f.kind);
 const role=guard?'sentinel':'ranged',name=guard?'Sentinel':'Ranged';
 const team=coop.supporters(role,f.seat,f.enemy);
 const index=team.findIndex(row=>row.p===P.p);
 const remaining=helper?team.slice(index+1):team;
 const next=remaining[0]?.p;
 return {f,guard,helper,role,name,team,index,next,remaining,selected:P.sel||[]}
}
function coLabel12(o,a=assist12()){
 if(!a||o.c||o.v!=null)return o.label;
 const {guard,helper,selected,next}=a;
 if(guard){
  if(selected.length)return 'Konfirmasi pembela';
  if(helper)return next!=null?'Lewati · teruskan ke P'+(next+1):'Lewati · tanpa pembela';
  return next!=null?'Minta Sentinel · P'+(next+1):'Tanpa pembela'
 }
 if(helper)return selected.length?'Konfirmasi bantuan · '+selected.length:'Lewati bantuan Ranged';
 return selected.length?'Konfirmasi penyerang · '+selected.length:'Kembali ke sasaran'
}
function assistPanel12(a){
 const {f,guard,helper,name,team,index,next,remaining,selected}=a;
 const actor='P'+(f.seat+1),enemy=f.enemy;
 const roster=remaining.map(row=>'P'+(row.p+1)+' · '+row.cards.map(c=>c.name).join(', ')).join('  /  ');
 let title='',note='',follow='';
 if(helper){
  title=name+' untuk '+actor+(team.length>1?' · Giliran '+(index+1)+' dari '+team.length:'');
  if(guard){
   note=enemy.name+' menyerang '+actor+'. Pilih satu Sentinel. Pembelamu akan lelah dan menerima luka yang lolos. Bayangan bisa mengubah hasil.';
   follow=next!=null?'Jika lewat, P'+(next+1)+' mendapat kesempatan.':'Jika lewat, serangan tanpa pembela. Semua luka ditanggung satu pahlawan '+actor+'.'
  }else{
   const strike=forecast12(P);
   const base=sum(strike.values.slice(0,f.members.length),v=>v),extra=strike.power-base;
   note=actor+' menyerang '+enemy.name+'. Pilih penyerang Ranged lalu konfirmasi. Mereka akan lelah. Pertahanan musuh dihitung sekali.';
   follow=selected.length?'Pilih lagi untuk membatalkan. Kosongkan pilihan untuk lewat.':'Tanpa pilihan, kamu boleh lewat.';
   if(next!=null)follow+=' Berikutnya P'+(next+1)+'.';
   else follow+=' Setelah itu serangan diselesaikan.';
   if(prefs.forecast)follow='Serangan tim '+base+' + bantuanmu '+extra+' · '+strike.hits+' luka. '+follow
  }
 }else if(guard){
  const {power}=forecast12(P);
  title=team.length?'Bantuan Sentinel':'Tidak ada Sentinel siap';
  note=enemy.name+' menyerang dengan kekuatan '+power+'. '+(f.kind==='group'?'Pilih pembela bersama.':'Pilih pembela sendiri atau lanjutkan tanpa pembela.');
  if(team.length&&f.kind==='defend')note=enemy.name+' menyerang dengan kekuatan '+power+'. Bela sendiri atau minta bantuan.';
  follow=team.length?(selected.length?'Kosongkan pilihan untuk meminta Sentinel. ':'')+'Rekan memutuskan bergiliran. Jika semua lewat, serangan tidak dibela.':'Tanpa pembela, satu pahlawanmu menerima seluruh luka. Nilai pertahanannya tidak dihitung.'
 }else{
  title=team.length?'Bantuan Ranged':'Serangan sendiri';
  note='Pilih penyerang untuk '+enemy.name+'.'+(enemy.ctrl!=null&&enemy.ctrl!==P.p?' Musuh P'+(enemy.ctrl+1)+' hanya bisa kamu serang dengan Ranged.':'');
  follow=team.length?'Konfirmasi minimal satu penyerang. Rekan yang siap kemudian memilih sendiri apakah ikut menyerang.':S.fight.includes(enemy)?'Tidak ada rekan dengan Ranged yang siap.':'Ranged tidak dapat membantu menyerang musuh di area ancaman.'
 }
 return '<div class="assist12"><b>'+icon(guard?'shield':'sword')+' '+attr(title)+'</b><p>'+attr(note)+'</p>'+
 (!helper&&roster?'<div class="roster12">'+attr(roster)+'</div>':'')+
 '<p class="then12">'+attr(follow)+'</p></div>'
}
