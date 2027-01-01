import type { Product } from '../engine/catalog'
import { changeResources } from '../engine/cards'
import { durinRules, durinStarter } from './durin'
import { lorienRules, lorienStarter } from './lorien'

// This order is also the order of starter presets and optional responses.
// A catalog entry alone never enables a product or assigns it an effect.
const starters = [durinStarter, lorienStarter] as const
type Starter = typeof starters[number]
type Pack = Starter['key']

export function loadStarters(cards: Print[], catalog: readonly Product[] = []) {
  const active: (Starter & {name:string})[] = []
  const reprints: Record<number,number> = {}
  const keys = new Map<number,Pack>()
  for (const starter of starters) {
    const {code,heroes,descriptions} = starter
    const product = catalog.find(p => p.code === code)
    // A reduced headless build can omit the campaign and all subsequent packs.
    if (!product || cards.length !== heroes[0]) break
    if (product.cards.length !== descriptions.length) throw Error(code+' tidak lengkap')
    const prints = product.cards.map((c,j) => {
      if (Number(c.number) !== j+1 || c.printId !== code+'-'+String(j+1).padStart(3,'0')) {
        throw Error('Urutan '+code+' keliru')
      }
      keys.set(cards.length+j,starter.key)
      return { engagement_cost:0, hit_points:0, ...c, id:c.printId, copies:c.quantity,
        category:c.type === 'Hero' ? 'hero' : 'player', traits:(c.traits||'').split('.').map(s=>s.trim()).filter(Boolean),
        effect_summary:descriptions[j]!, source:{...c,number:c.printId} }
    })
    cards.push(...prints)
    Object.assign(reprints,starter.reprints)
    active.push({...starter,name:product.name})
  }
  const packOf = (i:number) => keys.get(i)
  function available(i:number, collection:Partial<Record<Pack,boolean>>, legacySolo=false) {
    const key = packOf(i)
    // Solo saves predating the Durin toggle historically enabled those heroes.
    if (!key) return Number.isInteger(i) && !!cards[i]
    return collection[key] ?? (legacySolo && key==='durin')
  }
  return {active, reprints, packOf, available}
}

export type StarterOps = Pick<ScenarioOps,'pick'|'yes'|'seat'|'log'|'raise'> & {
  ask:SeatDecide
  draw(p:Seat,n:number):void
  recover(h:Unit,n:number):Step
  detach(a:Unit):Step
  enter(p:Seat,c:Unit,from:Unit[],played?:boolean):Step
  responses(title:string,tasks:TeamTask[]):Step
  wake(h:Unit):void
  gold(h:Unit,n:number):void
}

type TableOps = Omit<Parameters<typeof durinRules>[1] & Parameters<typeof lorienRules>[1], 'wake'|'gold'>

export function starterRules(api:typeof mirkwoodAPI, catalog:ReturnType<typeof loadStarters>, ops:TableOps) {
  const shared = {
    ...ops,
    wake(h:Unit) { h.t=false; ops.log(h.name+' siap kembali.',h.i) },
    gold(h:Unit,n:number) {
      changeResources(h,n)
      ops.log(h.name+' · '+(n>0?'+':'')+n+' bekal.',h.i)
    }
  }
  const rules = {durin:durinRules(api,shared), lorien:lorienRules(api,shared)}
  const listeners = catalog.active.map(pack=>rules[pack.key])
  function forCard(i:number) {
    const key = catalog.packOf(i)
    return key && rules[key]
  }
  // Entry reactions may come from a different deck, including for a Core ally.
  function* joined(p:Seat,c:Unit,played:boolean):Step {
    for (const pack of listeners) yield* pack.joined(p,c,played)
  }
  const abilities = (p:Seat) => listeners.flatMap(pack=>pack.abilities(p))
  return {...rules, forCard, joined, abilities}
}
