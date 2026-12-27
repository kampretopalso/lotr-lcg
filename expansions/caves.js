// Scenario rules shared by both runners. Prompt and zone operations are
// supplied by the runner so hands and searches stay with the correct seat.
function caveRules({players,seat,pick,yes,choose,log,attach,enter,leave,progress,reveal,hit,raise,finish,mendor}){
 const first=()=>players()[0];
 function lose(n,source){
  const amount=Math.min(S.progress,n);
  if(amount){S.progress-=amount;log(source+' · −'+amount+' kemajuan misi. Tersisa '+S.progress+'.')}
 }
 function* search(type,discard){
  const taken=new Set;
  for(const p of players()){
   const unique=new Map();
   for(const c of [...S.enc,...(discard?S.ed:[])])
    if(c.type===type&&!taken.has(c.name)&&!unique.has(c.name))unique.set(c.name,c);
   const pool=[...unique.values()].sort((a,b)=>a.i-b.i);
   if(!pool.length){log('Tidak ada pilihan berbeda yang tersisa.');continue}
   const t=type==='Location'?'lokasi dari dek pertemuan':'musuh dari dek atau buangan';
   const c=yield* pick(p,C[S.q].name,'Pilih '+t+'. Tiap pemain harus memilih judul berbeda.',pool,false,x=>
    x.type==='Location'?x.threat+' ancaman · '+x.quest_points+' kemajuan'+(trait(x,'Dark')?' · Dark':''):x.attack+' serang · '+x.hit_points+' nyawa');
   taken.add(c.name);pull(S.enc,c);pull(S.ed,c);S.stage.push(c);log(c.name+' ditambahkan ke area ancaman.',c.i)
  }
  shuffle(S.enc)
 }
 function* setup(){
  const p=first(),h=yield* pick(p,'Cave Torch','Pemain pertama memasang obor pada satu pahlawannya. Obor memakai satu slot Restricted.',oathMine(p,heroes()));
  yield* attach(h,card(B.torch));yield* search('Location',false)
 }
 function* next(){
  if(S.setting||S.end||S.q===B.chasm||S.progress<goal())return;
  if(S.q===B.keepers){
   if(!enemies().some(by(B.chief)))finish(true,'Goblin Chieftain dikalahkan. Para tawanan selamat dan sumpah terpenuhi.');
   return
  }
  if(S.team.some(by(131)))yield* mendor();
  S.q++;S.progress=0;cue('quest',C[S.q]);log('Tahap baru · '+C[S.q].name,S.q);
  if(S.q===B.surprise){
   S.stage.push(card(B.chief));yield* search('Enemy',true);
   log('Surprise Attack · '+enemies().length+' musuh. Target sekarang '+goal()+' kemajuan.',B.surprise)
  }else{
   const e=enemies().find(by(B.chief));
   if(e){clearShadows(e);pull(S.fight,e);pull(S.stage,e)}
   S.stage.push(card(B.pillar));
   log('Serang Cracked Pillar hingga ada 4 luka. Lalu pilih lokasi itu pada fase perjalanan.',B.pillar)
  }
 }
 function torchDiscard(torch){
  torch.t=true;const c=S.enc.shift();
  if(c){
   const arrived=c.type==='Enemy';
   (arrived?S.stage:S.ed).push(c);
   log('Cave Torch lelah · '+c.name+(arrived?' masuk area ancaman tanpa efek Saat dibuka.':' dibuang.'),B.torch)
  }else log('Cave Torch lelah · dek pertemuan kosong.',B.torch)
 }
 function* useTorch(p,torch){
  const l=yield* pick(p,'Cave Torch','Pilih lokasi Dark. Setelah obor lelah, buang kartu pertemuan teratas. Musuh masuk ke area ancaman.',caveDark(),true,
    l=>l.p+' / '+l.quest_points+' kemajuan · '+risk(l)+' ancaman');
  if(!l)return false;
  const max=Math.min(3,l.quest_points-l.p);
  const amount=yield* choose(p,'Cave Torch','Pilih jumlah kemajuan pada '+l.name+'.',Array.from({length:max+1},(_,j)=>[String(max-j)+' kemajuan',max-j]));
  torchDiscard(torch);
  if(amount)yield* progress(amount,l)
 }
 function canTravel(c){
  if(c.i===B.pillar)return c.d>=4;
  if(c.i===B.passage)return !!caveTorch()&&!caveTorch().t;
  if(c.i===B.dungeon)return !!S.enc.length;
  return true
 }
 function* travelCost(l){
  if(l.i===B.pillar){l.d-=4;log('Cracked Pillar · hapus 4 luka untuk bepergian.',l.i)}
  if(l.i===B.passage){
   const t=caveTorch();
   if(S.players&&t.ctrl!==first()&&!(yield* yes(t.ctrl,l.name,'Lelahkan obor untuk perjalanan tim? Musuh di atas dek akan masuk area ancaman.','Lelahkan Cave Torch')))return false;
   torchDiscard(t)
  }
  if(l.i===B.dungeon)yield* reveal();
  return true
 }
 function* explored(c){
  if(c.i===B.pillar){
   if(S.team.some(by(131)))yield* mendor();
   S.q=B.keepers;S.progress=0;S.stage.push(card(B.chief));cue('quest',C[S.q]);
   log('Oathkeepers · Goblin Chieftain kembali. Tempatkan 8 kemajuan agar ia bisa dilukai.',B.keepers)
  }else if(c.i===B.paths&&S.enc.length){
   const a=S.enc.splice(0,3),k=yield* pick(first(),c.name,'Pilih satu kartu untuk dibuka. Kartu lainnya masuk ke bawah dek.',a,false,x=>x.effect_summary);
   pull(a,k);S.enc.push(...a);S.enc.unshift(k);yield* reveal()
  }else if(c.i===B.stairs&&S.enc.length){
   const k=S.enc.shift();
   if(k.type==='Location'){S.loc=k;cue('travel',k);log(c.name+' · '+k.name+' menjadi lokasi aktif.',c.i)}
   else{S.ed.push(k);log(c.name+' · '+k.name+' dibuang.',c.i)}
  }else if(c.i===B.dungeon){
   const p=first(),s=seat(p);
   if(s.deck.length&&(yield* yes(p,c.name,'Cari satu sekutu dari 5 kartu teratas dekmu dan masukkan ke meja?','Cari sekutu'))){
    const a=s.deck.slice(0,5).filter(x=>x.type==='Ally'&&canEnter(x));
    const x=yield* pick(p,c.name,'Pilih sekutu yang masuk tanpa membayar.',a,true);
    if(x)pull(s.deck,x);
    shuffle(s.deck);
    if(x)yield* enter(p,x)
   }
  }
 }
 function tunnels(c){
  if(trait(c,'Goblin'))lose(S.stage.filter(by(B.tunnels)).length,'Goblin Tunnels')
 }
 function* treachery(c){
  const p=first(),t=c.name;
  if(c.i===B.ruin)for(const j of players()){
   const s=seat(j);
   const h=yield* pick(j,t,'Lelahkan satu karakter. Bila biaya kartu teratas dekmu mencapai sisa nyawanya, buang karakter itu.',oathMine(j,ready()));
   if(h)h.t=true;
   const x=s.deck.shift();
   if(x){
    s.bin.push(x);log(t+' · '+x.name+' dibuang. Biaya tercetak '+x.cost+'.',c.i);
    if(h&&(Number(x.cost)||0)>=life(h))yield* leave(h)
   }
  }
  if(c.i===B.lost){
   const torch=caveTorch();
   if(torch&&!torch.t&&(yield* yes(torch.ctrl??p,t,'Lelahkan obor atau lewati untuk mencegah kemajuan misi hingga akhir fase. Lokasi aktif tetap bisa dijelajahi.','Lelahkan Cave Torch')))torchDiscard(torch);
   else{S.cave.lost=true;log('Lost in the Dark · kemajuan pada misi dicegah hingga akhir fase.',c.i)}
  }
  if(c.i===B.eyes){
   const h=yield* pick(p,t,'Pasang pada pahlawanmu. Jika ia lelah di akhir pertempuran, buka kartu tambahan.',oathMine(p,heroes()).filter(h=>!has(h,B.eyes)));
   if(h){yield* attach(h,c);return true}
  }
  return false
 }
 function* watch(){
  for(const h of heroes().filter(h=>h.t&&has(h,B.eyes))){
   if(!S.team.includes(h)||!has(h,B.eyes))continue;
   log('Watchful Eyes · '+h.name+' lelah saat pertempuran berakhir. Buka 1 kartu.',B.eyes);
   yield* reveal()
  }
 }
 function* cancelWarg(e,p){
  const t=caveTorch();
  if(e.i!==B.warg||!t||t.t||S.players&&t.ctrl!==p)return false;
  if(!(yield* yes(p,e.name,'Lelahkan Cave Torch untuk membatalkan serangan dan mengembalikan Cavern Warg? Obor juga membuang kartu pertemuan teratas.','Batalkan serangan')))return false;
  torchDiscard(t);oathReturn(e);log('Cavern Warg kembali ke area ancaman.',e.i);return true
 }
 function* shadow(p,s,e,defs,ctx){
  switch(s.i){
   case B.warg:ctx.returnOnKill=true;break;
   case B.tunnels:ctx.extra+=trait(e,'Goblin')?3:1;break;
   case B.passage:e.b.noCombat=true;break;
   case B.mine:ctx.threatOnHit=batchRules()?(ctx.threatOnHit||0)+1:true;break;
   case B.lost:{
    const a=defs.filter(h=>S.team.includes(h));
    const h=a.length>1?yield* pick(p,s.name,'Satu pembela menerima 1 luka.',a):a[0];
    if(h)yield* hit(h,1,s.name);break
   }
  }
 }
 function* after(e,p,ctx,n,remaining,killed){
  if(e.i===B.troll)lose(Math.max(0,n-remaining),e.name);
  if(n)for(let i=0;i<ctx.threatOnHit&&players().includes(p);i++)raise(p,n,'Collapsed Mine');
  if(!players().includes(p)||!enemies().includes(e))return;
  if(e.i===B.chief){
   const x=caveStage();
   if(S.progress>=x&&S.fight.includes(e)&&(yield* yes(p,e.name,'Hapus '+x+' kemajuan misi? Jika dilewati, kembalikan musuh ini ke area ancaman.','Hapus '+x+' kemajuan')))lose(x,e.name);
   else if(S.fight.includes(e)){oathReturn(e);log(e.name+' kembali ke area ancaman.',e.i)}
   else if(S.progress>=x)lose(x,e.name)
  }
  if(ctx.returnOnKill&&killed&&S.fight.includes(e)){oathReturn(e);log('Cavern Warg · '+e.name+' kembali ke area ancaman.',B.warg)}
 }
 return {setup,next,useTorch,canTravel,travelCost,explored,tunnels,treachery,watch,cancelWarg,shadow,after}
}
