// MEC103 follows MEC102 in saved lists. Reprints retain their own print ID
// and stock, but resolve via the corresponding Revised Core effect.
export const D = {
  dain:190, ori:191, bifur:192, bombur:193, dori:194, keeper:196, miner:197, prospector:198,
  gloin:200, elder:201, cram:203, herbs:204, king:205, legacy:206, belt:207, map:208,
  tale:209, cache:210, lure:211, idle:212, song:213, nori:214, kili:215, fili:216,
  zigil:217, guard:218, pipe:219, ring:220
}
export const durinList = [
  1,2,3,3,3,3,3,2,3,2, // allies, #4–13
  2,2,3,2,2,2, // attachments
  2,3,2,3,2 // events
].flatMap((n,j) => Array<number>(n).fill(j+193))

const descriptions = [
  'Selama Dáin siap, semua karakter Dwarf mendapat +1 serangan dan +1 tekad.',
  'Jika kamu mengendalikan sedikitnya 5 karakter Dwarf, tarik 1 kartu tambahan pada awal fase Bekal.',
  'Aksi — Bayar 1 bekal dari seorang pahlawan untuk memberi Bifur 1 bekal. Pemain mana pun boleh memicu ini. Sekali per ronde.',
  'Aksi — Lelahkan Bombur dan pilih lokasi. Hingga akhir fase, ancamannya berkurang 1. Lokasi Underground sama sekali tidak menyumbang ancaman.',
  'Respons — Setelah luka ditetapkan pada seorang pahlawan, lelahkan Dori untuk memindahkan seluruh luka itu kepadanya.',
  'Respons — Setelah kamu memainkan Erebor Hammersmith, kembalikan perlengkapan teratas dari tumpukan buangan pemain mana pun ke tangan pemiliknya.',
  'Tidak dapat menyerang atau bertahan. Aksi — Lelahkan dan bayar 1 bekal Lore untuk menyiapkan satu karakter Dwarf.',
  'Respons — Setelah dibuang dari dekmu, masukkan sekutu ini ke permainan di bawah kendalimu.',
  'Respons — Saat masuk permainan, buang 3 kartu teratas dekmu. Lalu pilih 1 kartu dari tumpukan buanganmu dan kocok kembali ke dek.',
  'Buang Gandalf pada akhir ronde. Respons — Saat masuk permainan, tarik 3 kartu, beri 4 luka pada satu musuh, atau turunkan ancamanmu 5.',
  'Jika kamu mengendalikan sedikitnya 5 karakter Dwarf, setelah memainkan Glóin dari tangan kamu boleh memberi 2 bekal kepada seorang pahlawan.',
  'Respons — Setelah ikut misi, lihat kartu teratas dek pertemuan. Jika lokasi, tambah 1 kemajuan pada misi. Jika tidak, tekad sekutu ini berkurang 1 hingga akhir fase.',
  'Respons — Saat masuk permainan, pilih dan buang 1 perlengkapan Condition.',
  'Pasang pada pahlawan. Aksi — Buang Cram untuk menyiapkan pahlawan itu.',
  'Pasang pada pahlawan Lore. Aksi — Buang perlengkapan ini dan lelahkan pahlawannya untuk menyembuhkan semua luka satu karakter.',
  'Pasang pada pahlawan Dwarf. Aksi — Lelahkan perlengkapan ini untuk melihat 2 kartu teratas dekmu. Ambil 1 ke tangan dan buang sisanya.',
  'Pasang pada pahlawan Dwarf. Respons — Setelah memainkan karakter Dwarf dari tangan, lelahkan perlengkapan ini untuk menarik 1 kartu.',
  'Pasang pada pahlawan Dwarf. Aksi — Lelahkan perlengkapan ini untuk memberi pahlawannya ikon Leadership, Lore, Tactics atau Spirit hingga akhir fase.',
  'Pasang pada pahlawan. Aksi Perjalanan — Buang peta untuk menjadikan satu lokasi di area ancaman sebagai lokasi aktif. Kembalikan lokasi aktif sebelumnya ke area ancaman.',
  'Aksi — Lelahkan 2 sekutumu, kocok dek dan buang 5 kartu teratas. Masukkan hingga 2 sekutu dari kartu yang dibuang ini. Jumlah biayanya tidak boleh melebihi jumlah biaya kedua sekutu yang dilelahkan.',
  'Respons — Setelah dibuang dari dekmu, beri 2 bekal kepada satu pahlawanmu. Aksi — Bayar 1 bekal untuk menarik 1 kartu.',
  'Aksi — Siapkan semua karakter Dwarf.',
  'Aksi — Lelahkan X pahlawan Dwarf untuk memberi X bekal kepada seorang pahlawan dan menarik 1 kartu.',
  'Aksi — Pilih pahlawan Dwarf. Ia mendapat +2 tekad, +2 serangan dan +2 pertahanan hingga akhir ronde.',
  'Respons — Setelah kamu memainkan karakter Dwarf dari tangan, turunkan ancamanmu 1.',
  'Respons — Setelah dimainkan dari tangan saat Persiapan, cari Fili di dekmu dan masukkan ke permainan di bawah kendalimu. Lalu kocok dek.',
  'Respons — Setelah dimainkan dari tangan saat Persiapan, cari Kili di dekmu dan masukkan ke permainan di bawah kendalimu. Lalu kocok dek.',
  'Aksi — Lelahkan dan sebutkan angka. Buang 2 kartu teratas dekmu. Beri seorang pahlawanmu 1 bekal untuk setiap kartu dengan biaya yang sama dengan angka itu.',
  'Sentinel. Respons — Saat dimainkan dari tangan, buang 2 kartu teratas dekmu untuk mengurangi biayanya 2.',
  'Pasang pada karakter Dwarf. Maksimal 1 per karakter. Respons — Setelah satu kartu dibuang dari dekmu, lelahkan pipa untuk meletakkan kartu itu di bawah dekmu.',
  'Pasang pada pahlawan. Maksimal 1 per pahlawan dan 1 per dek. Aksi — Lelahkan cincin dan naikkan ancamanmu 1 untuk menyembuhkan 1 luka pahlawan itu, memberinya 1 bekal, atau menyiapkannya.'
]
export function durinPrints(product: import('../engine').Product): Print[] {
  if (product.cards.length !== descriptions.length) throw Error('MEC103 tidak lengkap')
  return product.cards.map((c,j) => {
    if (Number(c.number) !== j+1) throw Error('Urutan MEC103 keliru')
    return { engagement_cost:0, hit_points:0, ...c, id:c.printId, copies:c.quantity,
      category:c.type === 'Hero' ? 'hero' : 'player', traits:(c.traits||'').split('.').map(s=>s.trim()).filter(Boolean),
      effect_summary:descriptions[j]!, source:{...c,number:c.printId} }
  })
}

type DurinOps = Pick<ScenarioOps,'pick'|'yes'|'seat'|'log'|'raise'|'progress'> & {
  ask: SeatDecide
  draw(p:Seat,n:number):void
  heal(h:Unit,n:number):Step
  detach(a:Unit):Step
  enter(p:Seat,c:Unit,from:Unit[]):Step
  responses(title:string,tasks:TeamTask[]):Step
}
export function durinRules(api:typeof mirkwoodAPI, ops:DurinOps) {
  const {state,heroes,ready,trait,by,canEnter,shuffle,take,modify,cue} = api
  const {seat,log,pick,yes,draw,raise,enter,responses} = ops
  const own = (h:Unit,p:Seat) => (h.ctrl ?? 0) === p
  const dwarf = (h:Unit) => trait(h,'Dwarf')
  const five = (p:Seat) => state().team.filter(h=>own(h,p) && dwarf(h)).length >= 5
  const mine = (p:Seat) => heroes().filter(h=>own(h,p))
  const gear = (p:Seat,i:number) => state().team.filter(h=>own(h,p)).flatMap(h=>h.a.filter(a=>a.i===i && !a.t))
  const gold = (h:Unit,n:number) => { h.r+=n; log(h.name+' · '+(n>0?'+':'')+n+' bekal.',h.i) }
  const wake = (h:Unit) => {h.t=false; log(h.name+' siap kembali.',h.i)}
  const options = (p:Seat,c:Unit,desc:string,labels:string[]) => ops.ask(p,c.name,desc,labels.map((label,value)=>({label,v:value,c:null,sub:undefined})))
  const idleAllies = (p:Seat) => ready().filter(h=>own(h,p) && h.type==='Ally')
  const stage = () => state().stage.filter(c=>c.type==='Location' && !api.stageProtected(c))
  const lore = (p:Seat) => mine(p).filter(h=>api.match(h,'Lore') && h.r>0)
  function targets(c:Unit) {
    const hs=heroes(), i=c.i
    if(i===D.herbs) return hs.filter(h=>api.match(h,'Lore'))
    if(i===D.pipe) return state().team.filter(h=>dwarf(h) && !api.has(h,i))
    if(i===D.ring) return hs.filter(h=>!api.has(h,i))
    if([D.king,D.legacy,D.belt,D.song].includes(i)) return hs.filter(dwarf)
    if(c.type==='Attachment') return hs
    return null
  }
  function reason(p:Seat,c:Unit) {
    if(c.i===D.tale && (idleAllies(p).length<2 || !seat(p).deck.length)) return 'Perlu dua sekutu siap dan kartu dalam dek.'
    if(c.i===D.lure && !state().team.some(h=>dwarf(h)&&h.t)) return 'Belum ada Dwarf yang lelah.'
    if(c.i===D.cache && (!seat(p).deck.length || state().loc?.i===86)) return 'Belum dapat menarik kartu.'
    return ''
  }
  function guardOffer(p:Seat,c:Unit) {
    if(c.i!==D.guard || seat(p).deck.length<2 || typeof c.cost!=='number')return null
    return {normal:c.cost,reduced:c.cost-2,discard:2}
  }
  function* payGuard(p:Seat,c:Unit,offer:NonNullable<ReturnType<typeof guardOffer>>,funds:number):Step<number>{
    const {normal,reduced,discard:count}=offer
    if(funds>=normal && !(yield* yes(p,c.name,'Buang '+count+' kartu teratas dek untuk membayar '+reduced+' bekal. Jika dilewati, bayar '+normal+' bekal.','Buang '+count+' kartu')))return normal
    yield* discard(p,count,c)
    return reduced
  }
  function* discarded(p:Seat,cards:Unit[]):Step {
    const s=seat(p), tasks:TeamTask[]=[]
    for(const x of cards) {
      const when=()=>s.bin.includes(x)
      if(x.i===D.miner) tasks.push({p,id:x.i,confirm:true,text:'Masukkan penambang dari buangan tanpa membayar.',when,
        run:()=>enter(p,x,s.bin)})
      if(x.i===D.cache) tasks.push({p,id:x.i,confirm:true,text:'Beri satu pahlawanmu 2 bekal.',
        run:function*(){gold(yield* pick(p,x.name,'Pilih penerima 2 bekal.',mine(p)),2)}})
      for(const pipe of gear(p,D.pipe)) tasks.push({p,id:pipe.i,confirm:true,text:'Letakkan '+x.name+' di bawah dek.',
        when:()=>when() && !pipe.t, run:function*(){pipe.t=true;s.deck.push(take(s.bin,x))}})
    }
    if(tasks.length) yield* responses('Dibuang dari dek',tasks)
  }
  function* discard(p:Seat,n:number,c:Unit):Step<Unit[]> {
    const s=seat(p), cards=s.deck.splice(0,n)
    s.bin.push(...cards)
    log(c.name+' · Dibuang dari dek · '+cards.map(x=>x.name).join(', '),c.i)
    yield* discarded(p,cards)
    return cards
  }
  function* joined(p:Seat,c:Unit,played:boolean):Step {
    const s=seat(p), tasks:TeamTask[]=[]
    const add=(id:number,text:string,run:Task['run'])=>tasks.push({p,id,text,run,confirm:true})
    if(c.i===D.prospector && s.deck.length) add(c.i,'Buang 3 kartu teratas, lalu kocok kembali 1 kartu buangan.',function*(){
      yield* discard(p,3,c)
      if(s.bin.length){const x=yield* pick(p,c.name,'Kocok kembali ke dek.',s.bin);s.deck.push(take(s.bin,x));shuffle(s.deck)}
    })
    if(played && dwarf(c)) {
      if(c.i===D.gloin && five(p)) add(c.i,'Lima Dwarf · Beri seorang pahlawan 2 bekal.',function*(){
        gold(yield* pick(p,c.name,'Pilih pahlawan penerima.',heroes()),2)
      })
      if((c.i===D.kili || c.i===D.fili) && state().phase===1 && s.deck.length) {
        const id=c.i===D.kili?D.fili:D.kili
        add(c.i,'Cari '+api.C[id]!.name+' dan kocok dek.',function*(){
          const x=s.deck.find(by(id))
          if(x && canEnter(x)) yield* enter(p,x,s.deck)
          else log('Pasangan tidak tersedia.',c.i)
          shuffle(s.deck)
        })
      }
      if(mine(p).some(by(D.nori)) && s.threat) add(D.nori,'Turunkan ancaman 1 setelah memainkan '+c.name+'.',function*(){raise(p,-1,'Nori')})
      for(const a of gear(p,D.legacy)) add(a.i,'Lelahkan untuk menarik 1 kartu setelah memainkan '+c.name+'.',function*(){a.t=true;draw(p,1)})
    }
    if(tasks.length) yield* responses(c.name,tasks)
  }
  function* event(p:Seat,c:Unit,target?:Unit):Step {
    const s=seat(p)
    switch(c.i) {
      case D.cache: draw(p,1);break
      case D.lure: state().team.filter(h=>dwarf(h)&&h.t).forEach(wake);break
      case D.song: target!.song=(target!.song||0)+2;break
      case D.idle: {
        const hs=mine(p).filter(h=>dwarf(h)&&!h.t)
        let n=0
        while(hs.length){
          const h=yield* pick(p,c.name,'Lelahkan pahlawan Dwarf atau selesai. Bekal terkumpul '+n+'.',hs,true)
          if(!h) break
          take(hs,h).t=true;n++
        }
        if(n) gold(yield* pick(p,c.name,'Terima '+n+' bekal.',heroes()),n)
        draw(p,1);break
      }
      case D.tale: {
        let limit=0
        for(let j=0;j<2;j++){
          const a=yield* pick(p,c.name,'Lelahkan sekutu '+(j+1)+' dari 2.',idleAllies(p))
          a.t=true;limit+=Number(a.cost)||0
        }
        shuffle(s.deck)
        const cards=yield* discard(p,5,c)
        for(let j=0;j<2;j++){
          const valid=cards.filter(x=>s.bin.includes(x) && x.type==='Ally' && canEnter(x) && Number(x.cost)<=limit)
          if(!valid.length) break
          const a=yield* pick(p,c.name,'Masukkan sekutu. Sisa biaya '+limit+'.',valid,true)
          if(!a) break
          limit-=Number(a.cost);yield* enter(p,a,s.bin)
        }
      }
    }
  }

  function abilities(p:Seat) {
    const out:Unit[]=[]
    for(const h of state().team) {
      if(h.i===D.bifur && h.transfer!==state().round && mine(p).some(k=>k!==h && k.r>0)) out.push(h)
      if(!own(h,p)) continue
      if(!h.t && (h.i===D.bombur && api.locations().length ||
        h.i===D.keeper && lore(p).length && state().team.some(k=>dwarf(k)&&k.t) ||
        h.i===D.zigil && seat(p).deck.length)) out.push(h)
      for(const a of h.a) {
        if(!a.t && (a.i===D.cram && h.t || a.i===D.herbs && !h.t && state().team.some(x=>x.d) ||
          a.i===D.king && seat(p).deck.length || a.i===D.belt || a.i===D.ring ||
          a.i===D.map && state().phase===3 && stage().length)) out.push(a)
      }
    }
    return out
  }
  function* action(p:Seat,c:Unit,h:Unit):Step {
    const s=seat(p), S=state(), t=c.name
    switch(c.i) {
      case D.bifur: {
        const src=yield* pick(p,t,'Pindahkan 1 bekal ke Bifur.',mine(p).filter(k=>k!==c && k.r>0))
        c.transfer=S.round;gold(src,-1);gold(c,1);break
      }
      case D.bombur: {
        const loc=yield* pick(p,t,'Kurangi ancaman lokasi hingga akhir fase.',api.locations())
        c.t=true
        if(trait(loc,'Underground')) loc.b.zero=true
        else modify(loc,'r',-1,c.i)
        break
      }
      case D.keeper: {
        const target=yield* pick(p,t,'Siapkan satu Dwarf.',S.team.filter(k=>dwarf(k)&&k.t))
        const src=yield* pick(p,t,'Bayar 1 bekal Lore.',lore(p))
        gold(src,-1);c.t=true;wake(target);break
      }
      case D.cram: yield* ops.detach(c);wake(h);break
      case D.herbs: {
        const target=yield* pick(p,t,'Sembuhkan semua luka.',S.team.filter(x=>x.d))
        h.t=true;yield* ops.detach(c);yield* ops.heal(target,target.d);break
      }
      case D.king: {
        c.t=true
        const keep=yield* pick(p,t,'Ambil satu kartu. Sisanya dibuang.',s.deck.slice(0,2))
        s.hand.push(take(s.deck,keep))
        if(s.deck.length) yield* discard(p,1,c)
        break
      }
      case D.belt: {
        const labels=['Leadership','Lore','Tactics','Spirit']
        h.b.belt=labels[(yield* options(p,c,'Pilih ikon hingga akhir fase.',labels))!];c.t=true
        log(h.name+' mendapat ikon '+h.b.belt+'.',c.i);break
      }
      case D.map: {
        const l=yield* pick(p,t,'Jadikan lokasi ini aktif tanpa membayar biaya perjalanan.',stage())
        yield* ops.detach(c)
        if(S.loc) S.stage.push(S.loc)
        S.loc=take(S.stage,l);cue('travel',l);log(l.name+' menjadi lokasi aktif.',c.i);break
      }
      case D.zigil: {
        const n=yield* options(p,c,'Tebak biaya sebelum membuang 2 kartu.',Array.from({length:7},(_,i)=>String(i)))
        c.t=true
        const a=yield* discard(p,2,c), count=a.filter(x=>x.cost===n).length
        if(count) gold(yield* pick(p,t,'Terima '+count+' bekal.',mine(p)),count)
        break
      }
      case D.ring: {
        const labels=['Tambah 1 bekal']
        if(h.d) labels.push('Pulihkan 1 luka')
        if(h.t) labels.push('Siapkan pahlawan')
        const mode=labels[(yield* options(p,c,'Naikkan ancaman 1 untuk memakai cincin.',labels))!]
        c.t=true;raise(p,1,t)
        if(s.out) return
        if(mode===labels[0]) gold(h,1)
        else if(mode==='Pulihkan 1 luka') yield* ops.heal(h,1)
        else wake(h)
      }
    }
    log('Aksi · '+t,c.i)
  }
  function resource(p:Seat) {
    if(five(p) && mine(p).some(by(D.ori))) {log('Ori · Lima Dwarf, tarik 1 kartu tambahan.',D.ori);draw(p,1)}
  }
  function elder(h:Unit):TeamTask {
    const p=h.ctrl??0
    return {id:D.elder,p,confirm:true,text:'Lihat kartu teratas dek pertemuan.',when:()=>!!state().enc.length,run:function*(){
      const x=state().enc[0]!
      yield* ops.ask(p,h.name,x.name+(x.type==='Location'?' · Tambah 1 kemajuan.':' · Tekad berkurang 1.'),[{label:'Lanjutkan',v:true,c:x,sub:undefined}])
      if(x.type==='Location') yield* ops.progress(1)
      else modify(h,'w',-1,h.i)
    }}
  }
  function* redirect(h:Unit,n:number):Step<Unit> {
    if(h.type!=='Hero') return h
    const dori=ready().find(by(D.dori))
    if(!dori || !(yield* yes(dori.ctrl??0,dori.name,'Lelahkan Dori untuk menerima '+n+' luka sebagai pengganti '+h.name+'?'))) return h
    dori.t=true;log('Dori menerima luka '+h.name+'.',D.dori);return dori
  }
  return {targets,reason,guardOffer,payGuard,discarded,joined,event,abilities,action,resource,elder,redirect}
}
