import { D } from './durin'
import { E } from './lorien'
import { targets as coreTargets } from './core/targeting'

type PlayAPI = SoloAPI | TeamAPI
type Quote = ReturnType<typeof cardPayment>

// null means this play doesn't ask for a target. [] means it needs one
// but there is no legal choice. Keep seat and card order stable for journals.
export function playTargets(api:PlayAPI, S:GameState, c:Unit, p:Seat):Unit[]|null {
  const team='seat' in api
  if(c.i>=E.celeborn)return (team?api.teamElves:api.soloElves).targets(p,c)
  if(c.i>=D.dain)return (team?api.teamDurin:api.soloDurin).targets(c)
  return coreTargets(api,S,c,p)
}

export function recipients(api:PlayAPI,S:GameState,i:number):Seat[]|null {
  if(![37,40,41,47,50,52,63].includes(i))return null
  const team='seat' in api
  const active:Seat[]=team?api.order():[0]
  return active.filter(p=>{
    const player=team?api.seat(p):S
    switch(i){
      case 37:return S.loc?.i!==86 && (api.priorRules() || player.deck.length>0)
      case 40:return player.deck.length>0
      case 41:return (team?api.ownH(p):api.heroes()).some(h=>h.d>0)
      case 47:case 50:return (team?api.foes(p):S.fight).length>0
      case 63:return player.bin.length>0
      default:return true
    }
  })
}

function missingTarget(i:number){
  switch(i){
    case 21:return 'Perlu sekutu yang lelah.'
    case 22:return 'Perlu pahlawanmu yang siap dan pahlawan lain yang lelah.'
    case 24:return 'Perlu sekutu di tanganmu yang bisa masuk permainan.'
    case 26:return 'Belum ada karakter yang lelah.'
    case 32:case 50:case 66:return 'Belum ada musuh yang terlibat.'
    case 36:return 'Belum ada karakter yang terluka.'
    case 37:case 40:return 'Tidak ada pemain dengan kartu tersisa di dek.'
    case 41:return 'Belum ada pahlawan yang terluka.'
    case 47:return 'Perlu karakter Ranged milikmu yang siap dan musuh yang terlibat.'
    case 63:return 'Belum ada kartu di tumpukan buangan pemain aktif.'
    case 65:return 'Perlu sekutu non-Netral yang bisa masuk dari tumpukan buangan.'
    case 67:return 'Perlu kartu Spirit di tumpukan buanganmu.'
    case 68:return 'Belum ada pahlawan gugur yang bisa kembali.'
    case E.counsel:return 'Perlu Noldor unik milikmu dan karakter lain.'
    case E.lembas:return 'Kamu harus mengendalikan pahlawan Noldor atau Silvan.'
    case E.nenya:return 'Pasang hanya pada Galadriel.'
    case E.vilya:return 'Pasang hanya pada Elrond.'
    case E.wingfoot:return 'Perlu pahlawan Ranger.'
    case E.bow:return 'Perlu karakter Silvan dengan Ranged.'
    case E.tree:case E.voices:case E.pursuing:return 'Perlu sekutu Silvan yang kamu kendalikan.'
    case D.song:case D.king:case D.legacy:case D.belt:return 'Perlu pahlawan Dwarf.'
    default:return 'Belum ada sasaran yang sesuai.'
  }
}

export function playPlan(api:PlayAPI,S:GameState,q:Quote,planning:boolean) {
  const team='seat' in api, p=q.payer??0, c=q.card, i=c.i
  const targets=playTargets(api,S,c,p)
  const players=recipients(api,S,i)
  function blocked():string {
    if(team && !api.live(p))return 'Pemain ini sudah tereliminasi.'
    if([25,51,61,62,64].includes(i))return 'Kartu respons. Kamu akan ditawari saat pemicunya terjadi.'
    if(!q.free && c.type!=='Event' && (!planning || S.phase!==1))return 'Hanya saat giliran persiapanmu.'
    if(!(team?api.unique:api.canEnter)(c))return 'Kartu unik ini sudah ada di meja.'
    if(c.type==='Ally' && !api.canPlayAlly())return 'Batas satu sekutu untuk seluruh kelompok per ronde.'
    const wait=api.phaseRestriction(i)
    if(wait)return wait
    if(i===37 && S.loc?.i===86)return 'Enchanted Stream menutup tarikan kartu.'
    if(!q.free && !q.eligible.length)return 'Tidak ada pahlawan dengan ikon bekal '+c.sphere+'.'
    const rule=i>=E.celeborn?(team?api.teamElves:api.soloElves):
      i>=D.dain?(team?api.teamDurin:api.soloDurin):null
    const restriction=rule?.reason(p,c)
    if(restriction)return restriction
    if(q.noTarget)return missingTarget(i)
    if(q.available<q.minimum)return 'Bekal belum cukup. Tersedia '+q.available+' dari '+q.minimum+' yang dibutuhkan.'
    if(!q.enough)return 'Butuh bekal dari tiga pahlawan.'
    if(i===132 && (S.support || !S.team.some(api.by(131))))return 'Perlu Mendor dan hanya satu dukungan per ronde.'
    if((i===26&&!api.tired().length) || players?.length===0 || targets?.length===0)return missingTarget(i)
    return ''
  }
  return {q,reason:blocked(),targets,players}
}

// Keep the existing prompt wording and order in recordings. Only the payer
// selects private cards. Recipients can differ from the payer.
export function* choosePlay(api:PlayAPI,S:GameState,plan:ReturnType<typeof playPlan>):Step<{
  k:Unit|undefined; j:Seat|undefined; h:Unit|undefined; amount:number|undefined
}|null>{
  const {q,targets,players}=plan
  const team='seat' in api,p=q.payer??0,c=q.card,i=c.i
  if(plan.reason || !(team?api.seat(p):S).hand.includes(c))return null
  let k:Unit|undefined,j:Seat|undefined,h:Unit|undefined,amount:number|undefined
  if(targets){
    const desc=i===49?'Pilih musuh yang akan diserang.':i===22?
      (team?'Pilih pahlawanmu untuk dilelahkan.':'Lelahkan pahlawan ini untuk menyiapkan yang lain.'):
      !team&&i===24?'Pilih sekutu. Ia kembali ke tangan pada akhir fase.':'Pilih sasaran yang berpendar.'
    const prompt=team?api.pick(p,c.name,desc,targets,true):
      api.pick(c.name,desc,targets,true,x=>i===65?x.cost+' bekal':i===20&&x.i===0?'Juga mendapat ikon Spirit':'')
    const pick=yield* api.previewChoice(prompt,c.type==='Attachment'?{panel:'equip',card:c,paid:!q.free,free:q.free}:
      i===65?{panel:'variable',card:c}:null)
    if(!pick)return null
    k=pick
    if(i===65)amount=Number(k.cost)
  }
  if(players)j=team?yield* api.player(p,c,players):0
  if(i===40){
    const limit=Math.min(q.available,(team?api.seat(j!):S).deck.length)
    const option=team?api.choose:api.opt
    const opts=Array.from({length:limit},(_,r)=>option((r+1)+' bekal',r+1))
    const prompt=team?api.ask(p,c.name,'Berapa kartu yang ingin dilihat?',opts):
      api.ask(c.name,'Berapa kartu teratas yang ingin dilihat?',opts)
    const n=yield* api.previewChoice(prompt,{panel:'variable',card:c})
    if(!n)return null
    amount=n
  }
  // Solo Quick Strike has always selected its attacker after payment.
  if(team && i===49){
    const pick=yield* api.previewChoice(api.pick(p,c.name,'Pilih penyerang.',api.fighters(p,k!),true),{kind:'quick',enemy:k})
    if(!pick)return null
    h=pick
  }
  return {k,j,h,amount}
}
