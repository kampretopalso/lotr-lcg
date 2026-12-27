// Only presentation state. A save, undo, or restart rebuilds the public ledger.
const resumed12=new WeakSet();
const oldRules12=()=>priorRules()?'<div class="old12">'+icon('book')+' Aturan lama · Bab ini mempertahankan urutan pilihan sebelum v1.1. Bab baru memakai aturan saat ini.</div>':'';
function summaryAccess12(){
 return !!S&&!inHub&&!selecting&&(!duoPlaying||S.end||P&&seenBy===P.p)
}
function summaryLink12(){
 if(!summaryAccess12())return '';
 return btn('v8-round-'+S.round,icon('log')+' Ringkasan per ronde'+icon('next'),'choice recapLink12')
}
function recovery12(){
 if(!P||S.end||!resumed12.has(P)||!summaryAccess12())return '';
 const selected=(P.sel||[]).map(h=>seatName12(h));
 const plan=planPrompts.get(P);
 const detail=selected.length?'Sudah dipilih · '+selected.join(', '):plan?.panel==='manual'?'Sisa pembayaran · '+plan.remaining+' bekal':P.desc;
 const confirmation=P.mode==='select'?'Pilihan ini belum dikonfirmasi. Kamu masih bisa mengubahnya.':'';
 return '<section class="recovery12"><div class="cap">'+attr(scenarios[S.sc])+'</div>'+
 '<h3>Ronde '+S.round+' · '+(S.setting?'Pembukaan':phases[S.phase])+'</h3>'+
 (duoPlaying?'<p>Giliran Pemain '+(P.p+1)+'</p>':'')+
 changeRow12(C[S.q].name,goal()?S.progress+' / '+goal():'Tujuan khusus')+
 (S.loc?changeRow12(S.loc.name,S.loc.p+' / '+S.loc.quest_points):'')+
 '<div class="pending12"><small>Menunggu keputusan</small><b>'+attr(P.title)+'</b>'+
 (detail?'<p>'+attr(detail)+'</p>':'')+(confirmation?'<p>'+confirmation+'</p>':'')+'</div>'+
 oldRules12()+'</section>'
}
function showRecovery12(){
 const body=recovery12();if(!body)return;
 popup('Permainan dimuat',body+btn('v8-backtable','Lanjutkan permainan'+icon('next'),'primary')+summaryLink12(),'history12')
}
function restoredBetween12(){
 if(!S||!S.end?.win||!resumed12.has(S))return '';
 return '<div class="between12">Simpanan dimuat · '+attr(scenarios[S.sc])+' selesai pada ronde '+S.round+'. '+(S.sc<2?'Periksa pahlawan dan dek sebelum memulai bab berikutnya.':'Lihat hasil akhir kampanye.')+oldRules12()+'</div>'
}
function currentRound12(r){
 const end=r.end||roundPoint12();
 const steps=r.end?r.steps:[...r.steps,{phase:r.phase,point:end}];
 const totals=type=>sum(r.events.filter(e=>e.type===type),e=>e.n);
 return {end,steps,loc:totals('loc'),progress:totals('quest'),hits:totals('wound'),healed:totals('heal'),kills:totals('kill')}
}
const roundSeat12=p=>S.players?'P'+(p+1)+' · ':'';
function recapChanges12(from,to){
 const lines=[];
 if(from.q!==to.q)lines.push(C[from.q].name+' → '+C[to.q].name);
 else if(from.progress!==to.progress)lines.push('Kemajuan misi '+from.progress+' → '+to.progress);
 if(from.location?.i!==to.location?.i)lines.push('Lokasi aktif · '+(from.location?C[from.location.i].name:'—')+' → '+(to.location?C[to.location.i].name:'—'));
 if(S.players&&from.first!==to.first)lines.push('Pemain pertama P'+(from.first+1)+' → P'+(to.first+1));
 for(const [p,s] of to.players.entries()){
  const a=from.players[p],label=roundSeat12(p);
  if(a.threat!==s.threat)lines.push(label+'Ancaman '+a.threat+' → '+s.threat);
  if(a.allies!==s.allies)lines.push(label+'Sekutu '+a.allies+' → '+s.allies);
  if(!a.out&&s.out)lines.push(label+'Tereliminasi');
  for(const h of s.heroes){
   const old=a.heroes.find(x=>x.id===h.id);
   if(old&&old.r!==h.r)lines.push(label+C[h.i].name+' · bekal '+old.r+' → '+h.r);
   if(!old)lines.push(label+C[h.i].name+' masuk ke meja')
  }
  for(const h of a.heroes)if(!s.heroes.some(x=>x.id===h.id))lines.push(label+C[h.i].name+' meninggalkan meja')
 }
 return lines
}
function recapEvent12(e){
 if(e.type==='threat')return roundSeat12(e.p)+e.source+' · ancaman '+(e.n>0?'+':'')+e.n;
 if(e.type==='resolve')return e.i+' tekad − '+e.n+' ancaman = '+(e.i-e.n);
 const text={response:'respons luka memberi '+e.n+' bekal',wound:'menerima '+e.n+' luka',heal:'pulih '+e.n+' luka',lost:'gugur',kill:'dikalahkan',loc:'+'+e.n+' kemajuan lokasi',quest:'+'+e.n+' kemajuan misi'};
 return (e.p!=null&&['wound','heal','lost','response'].includes(e.type)?roundSeat12(e.p):'')+C[e.i].name+' · '+text[e.type]+(e.source?(e.type==='kill'?' oleh ':' dari ')+e.source:'')
}
function roundPage12(n){
 if(!summaryAccess12())return;
 const book=roundBooks12.get(S),r=book?.[n-1];
 if(!r)return;
 const m=currentRound12(r),end=m.end;
 const status=r.end?'Selesai':S.end?S.end.win?'Menang':'Kalah':P?.mode==='graduated'?'Latihan selesai':'Berjalan';
 const nav=(k,label)=>k<1||k>book.length?'<span></span>':btn('v8-round-'+k,label,'quiet');
 let html='<nav class="roundNav12">'+nav(n-1,'‹ Sebelumnya')+'<b>Ronde '+n+'</b>'+nav(n+1,'Berikutnya ›')+'</nav>';
 html+='<div class="recapTitle12"><div class="cap">'+attr(scenarios[S.sc])+' · '+status+'</div><h3>'+attr(C[end.q].name)+((end.target??C[end.q].quest_points)?' · '+end.progress+' / '+(end.target??C[end.q].quest_points):'')+'</h3></div>';
 html+='<div class="roundTotals12">'+[[m.progress,'Kemajuan misi'],[m.loc,'Kemajuan lokasi'],[m.kills,'Musuh kalah'],[m.hits,'Luka diterima'],[m.healed,'Luka pulih']].map(([amount,label])=>'<div><b>'+amount+'</b>'+label+'</div>').join('')+'</div>';
 html+='<div class="cap">Awal ronde → '+(r.end||S.end?'akhir ronde':'sekarang')+'</div>';
 for(const [p,s] of end.players.entries()){
  const a=r.start.players[p];
  html+=changeRow12(S.players?'Pemain '+(p+1)+(s.out?' · Keluar':''):'Rombongan','Ancaman '+a.threat+' → '+s.threat+' · Bekal '+a.resources+' → '+s.resources)
 }
 html+='<div class="cap">Perubahan tiap fase</div>';
 let prev=r.start,any=false;
 for(const step of m.steps){
  const changes=recapChanges12(prev,step.point);
  const events=r.events.filter(e=>e.phase===step.phase).map(recapEvent12);
  prev=step.point;
  if(!changes.length&&!events.length)continue;
  any=true;
  const list=[...events,...changes];
  html+='<details class="phaseRecap12"><summary>'+(step.phase<0?'Pembukaan':phases[step.phase])+'<small>'+list.length+' catatan</small></summary>'+list.map(msg=>'<p>'+attr(msg)+'</p>').join('')+'</details>'
 }
 if(!any)html+=note12('Belum ada perubahan yang tercatat.');
 html+=note12('Kemajuan menunjukkan jumlah yang ditempatkan sepanjang ronde. Bekal menunjukkan total yang masih dimiliki pahlawan di meja.');
 html+=oldRules12()+btn(duoPlaying?'co-log':'log','Buka riwayat permainan','choice')+btn('close','Tutup ringkasan','secondary');
 popup('Ringkasan per ronde',html,'history12')
}
