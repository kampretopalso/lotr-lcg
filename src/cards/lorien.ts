// MEC104 · append-only indices for the offline runner and existing journals.
export const E = {
  celeborn:221, galadriel:222, haldir:223, naith:224, minstrel:225, handmaiden:226,
  greenwood:228, runner:230, guide:231, orophin:232, refugee:233, tracker:234,
  lembas:235, nenya:236, lorien:237, wingfoot:238, runes:240, counsel:241,
  voices:242, host:243, tree:244, archer:245, rumil:246, bow:247, hands:248,
  pursuing:249, vilya:250, elrond:251
}
export const lorienList = [
  3,3,3,2,3,2,2,3,2,2,2, // 27 allies
  2,3,3,2, // 10 attachments
  2,2,2,3,2,2 // 13 events
].flatMap((n,j)=>Array<number>(n).fill(j+E.naith))

const descriptions = [
  'Respons — Setelah sekutu Silvan masuk permainan, ia mendapat +1 tekad, serangan dan pertahanan hingga akhir ronde.',
  'Tidak dapat ikut misi, menyerang atau bertahan. Sekutumu tidak lelah saat ikut misi pada ronde mereka masuk. Aksi sekali per ronde — Lelahkan Galadriel. Pemain pilihanmu menurunkan ancaman 1 dan menarik 1 kartu.',
  'Ranged. Aksi Pertempuran sekali per ronde — Jika belum ada musuh yang terlibat denganmu ronde ini, lelahkan Haldir untuk langsung menyerang musuh yang tidak terlibat denganmu.',
  'Sentinel. Respons — Setelah sekutu Silvan milikmu meninggalkan permainan, siapkan Defender of the Naith.',
  'Respons — Saat masuk, cari 1 peristiwa di antara 5 kartu teratas dekmu. Ambil ke tangan dan kocok kembali sisanya ke dek.',
  'Respons — Saat masuk, pilih pemain untuk menurunkan ancamannya 1.',
  'Buang Gandalf pada akhir ronde. Respons — Saat masuk, tarik 3 kartu, beri 4 luka kepada satu musuh, atau turunkan ancamanmu 5.',
  'Ranged. Respons — Saat masuk, siapkan satu pahlawan.',
  'Aksi — Lelahkan untuk melihat kartu teratas dek pertemuan.',
  'Saat menyerang sendirian, abaikan pertahanan musuh.',
  'Respons — Saat masuk, pilih pahlawan. Ia tidak lelah saat ikut misi ronde ini.',
  'Ranged. Respons — Saat masuk, ambil 1 sekutu Silvan dari buanganmu ke tangan.',
  'Wajib — Setelah satu karakter meninggalkan permainan, buang Silvan Refugee dari permainan.',
  'Respons — Setelah karakter Silvan menjadi siap saat Pemulihan, sembuhkan 1 lukanya.',
  'Hanya jika kamu mengendalikan pahlawan Noldor atau Silvan. Pasang pada pahlawan. Aksi — Buang untuk menyiapkan pahlawan itu dan menyembuhkan 3 lukanya.',
  'Pasang pada Galadriel. Ia mendapat ikon Lore. Aksi Misi — Lelahkan Nenya dan Galadriel untuk menambahkan tekadnya ke tekad karakter lain hingga akhir fase.',
  'Pasang pada pahlawan. Aksi — Lelahkan untuk mengurangi biaya sekutu Silvan berikutnya yang dimainkan fase ini sebanyak 1, minimum 1.',
  'Pasang pada pahlawan Ranger. Respons — Setelah ia ikut misi, sebut musuh, lokasi atau pengkhianatan. Jika jenis itu terungkap pada fase Misi ini, lelahkan Wingfoot untuk menyiapkannya.',
  'Respons — Batalkan efek Saat Dibuka dari kartu yang baru diungkap dari dek pertemuan.',
  'Aksi — Tarik 2 kartu. Lalu buang 1 kartu dari tangan.',
  'Aksi — Jika kamu mengendalikan karakter Noldor unik, beri karakter lain +1 tekad hingga akhir fase dan turunkan ancamanmu 3.',
  'Aksi Pertempuran — Kembalikan sekutu Silvan milikmu ke tangan untuk memilih musuh yang terlibat dengan pemain. Musuh itu tidak dapat menyerang pemain tersebut fase ini.',
  'Aksi Persiapan — Kembalikan semua sekutu Silvan milikmu ke tangan. Lalu mainkan mereka satu demi satu tanpa biaya.',
  'Aksi — Kembalikan sekutu Silvan milikmu ke tangan untuk mencari sekutu Silvan di antara 5 kartu teratas dekmu. Masukkan ke permainan dan kocok sisanya ke dek. Maksimal 1 kali per fase.',
  'Ranged. Respons — Saat masuk, beri 1 luka kepada musuh yang tidak terlibat denganmu.',
  'Ranged. Respons — Setelah dimainkan dari tangan, pilih musuh yang terlibat dengan pemain. Beri 1 luka per karakter Ranged yang kamu kendalikan.',
  'Restricted. Pasang pada karakter Silvan dengan Ranged. Ia mendapat +1 serangan, atau +2 saat menyerang musuh yang tidak terlibat dengannya.',
  'Aksi — Lelahkan karakter Ranged milikmu untuk langsung menyerang musuh di area ancaman. Ia mendapat +1 serangan untuk serangan ini.',
  'Aksi — Kembalikan sekutu Silvan milikmu ke tangan untuk memilih pemain. Beri 1 luka ke setiap musuh yang terlibat dengannya.',
  'Pasang pada Elrond. Ia mendapat ikon Spirit. Aksi — Lelahkan Elrond dan Vilya. Buka kartu teratas dekmu. Kamu boleh langsung memainkan atau memasukkannya tanpa biaya jika bisa. Jika tidak, letakkan di bawah dek.',
  'Bekal Elrond dapat membayar sekutu dari semua bidang. Respons — Setelah efek kartu lain menyembuhkan karakter, sembuhkan 1 luka lagi pada karakter itu.'
]
export function lorienPrints(product: import('../engine').Product): Print[] {
  if(product.cards.length!==descriptions.length) throw Error('MEC104 tidak lengkap')
  return product.cards.map((c,j)=>{
    if(Number(c.number)!==j+1) throw Error('Urutan MEC104 keliru')
    return {engagement_cost:0,hit_points:0,...c,id:c.printId,copies:c.quantity,
      category:c.type==='Hero'?'hero':'player', traits:(c.traits||'').split('.').map(s=>s.trim()).filter(Boolean),
      effect_summary:descriptions[j]!,source:{...c,number:c.printId}}
  })
}

type LorienOps = Pick<ScenarioOps,'pick'|'yes'|'seat'|'log'|'raise'|'hit'|'players'> & {
  ask:SeatDecide
  draw(p:Seat,n:number):void
  heal(h:Unit,n:number):void
  detach(a:Unit):Step
  enter(p:Seat,c:Unit,from:Unit[],played:boolean):Step
  leave(h:Unit,back:boolean):Step
  returned(p:Seat,c:Unit):Step
  attack(e:Unit,list:Unit[],bonus?:number):Step
  splash(a:Unit[],n:number,source:string):Step
  free(p:Seat,c:Unit):Step
  responses(title:string,tasks:TeamTask[]):Step
}
export function lorienRules(api:typeof mirkwoodAPI,ops:LorienOps) {
  const {state,heroes,trait,canEnter,take,shuffle,modify,ranged,wp,allows}=api
  const {pick,seat,yes,draw,log,raise,responses}=ops
  const owner=(h:Unit)=>h.ctrl??0
  const mine=(p:Seat)=>state().team.filter(h=>owner(h)===p)
  const silvan=(h:Unit)=>trait(h,'Silvan')
  const ally=(h:Unit)=>h.type==='Ally' && silvan(h)
  const elfHero=(h:Unit)=>h.type==='Hero' && (silvan(h)||trait(h,'Noldor'))
  const outside=(p:Seat)=>api.enemies().filter(e=>!state().fight.includes(e)||owner(e)!==p)
  const staged=()=>state().stage.filter(c=>c.type==='Enemy')
  const shooters=(p:Seat)=>mine(p).filter(h=>ranged(h)&&!h.t&&allows(h,'attack'))
  const phase=()=>state().round*10+state().phase
  function* player(p:Seat,c:Unit,ps=ops.players()):Step<Seat>{
    if(ps.length===1) return ps[0]!
    return (yield* ops.ask(p,c.name,'Pilih pemain.',ps.map(v=>({v,label:'Pemain '+(v+1)+' · ancaman '+seat(v).threat,c:null,sub:undefined}))))??p
  }
  function wake(h:Unit){h.t=false;log(h.name+' siap kembali.',h.i)}
  function targets(p:Seat,c:Unit){
    const hs=heroes()
    switch(c.i){
      case E.lembas:return mine(p).some(elfHero)?hs:[]
      case E.nenya:return hs.filter(h=>h.i===E.galadriel)
      case E.vilya:return hs.filter(h=>h.i===E.elrond)
      case E.lorien:return hs
      case E.wingfoot:return hs.filter(h=>trait(h,'Ranger'))
      case E.bow:return state().team.filter(h=>silvan(h)&&ranged(h))
      case E.counsel:return state().team.filter(h=>mine(p).some(k=>k!==h&&k.unique&&trait(k,'Noldor')))
      case E.voices:case E.pursuing:case E.tree:return mine(p).filter(ally)
      case E.hands:return shooters(p)
      default:return null
    }
  }
  function reason(p:Seat,c:Unit){
    const S=state()
    if(c.i===E.host && (S.phase!==1||!mine(p).some(ally)))return 'Perlu sekutu Silvan saat Persiapan.'
    if(c.i===E.voices && S.phase!==5)return 'Tunggu fase Pertempuran.'
    if([E.pursuing,E.voices].includes(c.i)&&!S.fight.length)return 'Belum ada musuh yang terlibat.'
    if(c.i===E.hands&&!staged().length)return 'Perlu musuh di area ancaman.'
    if(c.i===E.tree&&seat(p).treePhase===phase())return 'The Tree People sudah dimainkan fase ini.'
    if([E.tree,E.runes].includes(c.i)&&!seat(p).deck.length)return 'Dek kosong.'
    if(c.i===E.runes&&S.loc?.i===86)return 'Enchanted Stream menutup tarikan kartu.'
    if(c.i===E.counsel&&!targets(p,c)?.length)return 'Perlu Noldor unik dan karakter lain.'
    return ''
  }
  function cost(c:Unit,n:number,consume=false){
    if(ally(c)&&state().discountPhase===phase()){
      if(consume)delete state().discountPhase
      return n>1?n-1:n
    }
    return n
  }
  function* joined(p:Seat,c:Unit,played:boolean):Step{
    const S=state(),s=seat(p),tasks:TeamTask[]=[]
    if(S.prison?.i===E.galadriel || mine(p).some(h=>h.i===E.galadriel))c.entered=S.round
    if(!ally(c))return
    const add=(src:Unit,text:string,run:Task['run'])=>tasks.push({p:owner(src),id:src.i,text,run,confirm:true})
    const lord=S.team.find(h=>h.i===E.celeborn)
    if(lord)add(lord,c.name+' mendapat +1 tekad, serangan dan pertahanan ronde ini.',function*(){
      c.celeborn=1;log('Celeborn · '+c.name+' mendapat +1 tekad, serangan dan pertahanan.',lord.i)
    })
    switch(c.i){
      case E.minstrel:if(s.deck.length)add(c,'Cari peristiwa di 5 kartu teratas.',function*(){
        const cards=s.deck.slice(0,5).filter(x=>x.type==='Event')
        if(cards.length)s.hand.push(take(s.deck,yield* pick(p,c.name,'Ambil satu peristiwa.',cards)))
        else log('Tidak ada peristiwa di lima kartu teratas.',c.i)
        shuffle(s.deck)
      });break
      case E.handmaiden:add(c,'Turunkan ancaman satu pemain 1.',function*(){raise(yield* player(p,c),-1,c.name)});break
      case E.greenwood:if(heroes().some(h=>h.t))add(c,'Siapkan satu pahlawan.',function*(){
        wake(yield* pick(p,c.name,'Siapkan pahlawan.',heroes().filter(h=>h.t)))
      });break
      case E.guide:if(heroes().some(x=>x.i!==E.galadriel))add(c,'Pilih pahlawan yang tidak lelah saat ikut misi.',function*(){
        const h=yield* pick(p,c.name,'Tidak lelah saat ikut misi ronde ini.',heroes().filter(x=>x.i!==E.galadriel))
        h.guideRound=S.round;log(h.name+' dapat ikut misi tanpa lelah.',c.i)
      });break
      case E.orophin:if(s.bin.some(ally))add(c,'Ambil sekutu Silvan dari buangan.',function*(){
        s.hand.push(take(s.bin,yield* pick(p,c.name,'Kembalikan ke tangan.',s.bin.filter(ally))))
      });break
      case E.archer:case E.rumil:{
        const foes=(c.i===E.archer?outside(p):S.fight).filter(e=>allows(e,'damage','player'))
        const n=c.i===E.archer?1:mine(p).filter(ranged).length
        if(foes.length&&(played||c.i===E.archer))add(c,'Beri '+n+' luka kepada musuh.',function*(){
          yield* ops.hit(yield* pick(p,c.name,'Beri '+n+' luka.',foes),n,c.name)
        })
      }
    }
    if(tasks.length)yield* responses('Sekutu Silvan masuk',tasks)
  }
  function* left(p:Seat,c:Unit):Step{
    const S=state()
    for(const h of S.team.filter(x=>x.i===E.refugee)){
      if(S.team.includes(h)){log('Silvan Refugee dibuang karena '+c.name+' meninggalkan permainan.',h.i);yield* ops.leave(h,false)}
    }
    if(ally(c))for(const h of mine(p).filter(h=>h.i===E.naith&&h.t)){
      if(yield* yes(p,h.name,'Siapkan setelah '+c.name+' meninggalkan permainan?'))wake(h)
    }
  }
  // Host returns its whole group before Forced effects inspect the table.
  function* bounce(p:Seat,group:Unit[]):Step{
    for(const h of group)yield* ops.leave(h,true)
    for(const h of group){
      yield* left(p,h)
      yield* ops.returned(p,h)
    }
  }
  function* healed(h:Unit):Step{
    const elrond=state().team.find(x=>x.i===E.elrond)
    if(elrond&&h.d&&(yield* yes(owner(elrond),elrond.name,'Sembuhkan 1 luka lagi pada '+h.name+'?')))ops.heal(h,1)
  }
  function* refresh(h:Unit):Step{
    if(!silvan(h))return
    for(const tracker of state().team.filter(x=>x.i===E.tracker)){
      if(h.d&&(yield* yes(owner(tracker),tracker.name,'Sembuhkan 1 luka pada '+h.name+' yang baru siap?'))){
        ops.heal(h,1);yield* healed(h)
      }
    }
  }
  function* commit(h:Unit):Step{
    const a=h.a.find(x=>x.i===E.wingfoot&&!x.t)
    if(!a)return
    a.b.named=yield* ops.ask(owner(h),a.name,'Siapkan '+h.name+' jika jenis ini terungkap saat misi.',[
      ['Enemy','Musuh'],['Location','Lokasi'],['Treachery','Pengkhianatan'],['','Lewati']
    ].map(([v,label])=>({label:label!,v:v!,c:null,sub:undefined})))
  }
  function reveal(c:Unit){
    if(state().phase!==2)return
    for(const h of state().team){
      const a=h.a.find(x=>x.i===E.wingfoot&&!x.t&&x.b.named===c.type)
      if(a){a.t=true;log('Wingfoot · '+c.name+' terungkap.',a.i);wake(h)}
    }
  }
  function abilities(p:Seat){
    const S=state(),list:Unit[]=[]
    for(const h of mine(p)){
      if(!h.t&&h.usedRound!==S.round){
        if(h.i===E.galadriel)list.push(h)
        if(h.i===E.haldir&&S.phase===5&&seat(p).engagedRound!==S.round&&allows(h,'attack')&&outside(p).length)list.push(h)
      }
      for(const a of h.a)if(!a.t){
        if(a.i===E.lembas&&(h.d||h.t)||a.i===E.lorien&&S.discountPhase!==phase()||
          a.i===E.nenya&&!h.t&&S.phase===2&&S.team.length>1||
          a.i===E.vilya&&!h.t&&seat(p).deck.length)list.push(a)
      }
    }
    return list
  }
  function* action(p:Seat,c:Unit,h:Unit):Step{
    const S=state(),s=seat(p)
    switch(c.i){
      case E.galadriel:{
        const q=yield* player(p,c)
        h.t=true;h.usedRound=S.round;raise(q,-1,c.name);draw(q,1);break
      }
      case E.haldir:{
        const e=yield* pick(p,c.name,'Serang musuh yang tidak terlibat denganmu.',outside(p),true)
        if(e){h.usedRound=S.round;yield* ops.attack(e,[h])}
        break
      }
      case E.nenya:{
        const k=yield* pick(p,c.name,'Tambahkan '+wp(h)+' tekad hingga akhir fase.',S.team.filter(x=>x!==h),true)
        if(k){c.t=h.t=true;modify(k,'w',wp(h),c.i);log('Nenya · '+k.name+' mendapat +'+wp(h)+' tekad.',c.i)}
        break
      }
      case E.lorien:c.t=true;S.discountPhase=phase();log('Sekutu Silvan berikutnya fase ini lebih murah 1 bekal, minimum 1.',c.i);break
      case E.lembas:yield* ops.detach(c);wake(h);if(h.d){ops.heal(h,3);yield* healed(h)}break
      case E.vilya:{
        c.t=h.t=true
        const x=s.deck.shift()!
        log('Vilya membuka '+x.name+'.',c.i)
        yield* ops.free(p,x)
        break
      }
    }
  }
  function* event(p:Seat,c:Unit,k?:Unit):Step{
    const S=state(),s=seat(p)
    switch(c.i){
      case E.runes:{
        const before=s.hand.length
        draw(p,2)
        if(s.hand.length===before+2)s.bin.push(take(s.hand,yield* pick(p,c.name,'Buang 1 kartu dari tangan.',s.hand)))
        break
      }
      case E.counsel:modify(k!,'w',1,c.i);raise(p,-3,c.name);break
      case E.hands:yield* ops.attack(yield* pick(p,c.name,'Serang musuh di area ancaman dengan +1 serangan.',staged()),[k!],1);break
      case E.host:{
        const xs=mine(p).filter(ally)
        yield* bounce(p,xs)
        while(xs.length&&api.canPlayAlly()){
          const options=xs.filter(x=>s.hand.includes(x)&&canEnter(x))
          if(!options.length)break
          const x=take(xs,options.length===1?options[0]!:yield* pick(p,c.name,'Mainkan sekutu berikutnya tanpa biaya.',options))
          S.allyPlayed=true;cost(x,0,true);yield* ops.enter(p,x,s.hand,true)
        }
        break
      }
      case E.tree:{
        s.treePhase=phase()
        yield* bounce(p,[k!])
        const xs=s.deck.slice(0,5).filter(x=>ally(x)&&canEnter(x))
        if(xs.length){
          const x=yield* pick(p,c.name,'Masukkan sekutu Silvan tanpa biaya.',xs)
          yield* ops.enter(p,x,s.deck,false)
        } else log('Tidak ada sekutu Silvan yang bisa masuk.',c.i)
        shuffle(s.deck);break
      }
      case E.voices:case E.pursuing:{
        yield* bounce(p,[k!])
        if(c.i===E.voices){
          const e=yield* pick(p,c.name,'Cegah serangan terhadap pemain ini.',S.fight)
          api.stopAttack(e,S.players?owner(e):true,c.i)
          log(e.name+' tidak dapat menyerang pemain itu fase ini.',c.i)
        }else{
          const q=yield* player(p,c,ops.players().filter(v=>S.fight.some(e=>owner(e)===v)))
          yield* ops.splash(S.fight.filter(e=>owner(e)===q&&allows(e,'damage','player')),1,c.name)
        }
      }
    }
  }
  return {joined,left,refresh,healed,commit,reveal,targets,reason,abilities,action,event,cost}
}
