import type { CardType, Sphere } from './cards'

interface Named { readonly name: string; readonly unique?: boolean }
interface RuntimeCard extends Named {
  readonly type: CardType
  readonly category?: string
  readonly id?: string
  readonly source?: { readonly number: number | string; readonly name?: string }
}

export interface Printing extends Named {
  readonly printId: string
  readonly version: string
  readonly number: string
  readonly quantity: number
  readonly type: CardType
  readonly sphere?: Sphere
  readonly traits?: string
  readonly encounter?: string
  readonly subtype?: string
  readonly text?: string
  readonly reverse?: string
  readonly shadow?: string
  readonly easy?: number
}
export interface Product {
  readonly code: string
  readonly name: string
  readonly cards: readonly Printing[]
}

export const titleKey = (name: string): string => name.normalize('NFC').trim()
  .replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase()

type Host = Named & { readonly a?: readonly Named[] }
export function canEnterUnique(card: Named, active: readonly Host[], key = titleKey): boolean {
  if (!card.unique) return true
  const candidate = key(card.name)
  const matches = (c: Named) => key(c.name) === candidate
  return !active.some(c => matches(c) || c.a?.some(matches))
}

// Runtime indices remain the wire format for v1.3 saves. Only explicitly
// implemented cards live here. Browsing a CSV never enables a hero or effect.
export function activePool(runtime: readonly RuntimeCard[]) {
  // Only printed names are cached. The actual board and attachments are
  // checked every time, including after control changes or leaving play.
  const names = new Map(runtime.map(c => [c.name, titleKey(c.name)]))
  const key = (name: string) => names.get(name) ?? titleKey(name)
  const canEnter = (card: Named, active: readonly Host[]) => canEnterUnique(card,active,key)
  const keys = new Map<number, string>()
  const players: number[] = []
  runtime.forEach((c,i) => {
    if (c.category === 'hero' && c.type === 'Hero') keys.set(i, key(c.name))
    if (c.category === 'player') players.push(i)
  })
  const heroes = [...keys.keys()]
  function has(ids: readonly (number|null)[], id: number) {
    return keys.has(id) && ids.some(other => other !== null && keys.get(other) === keys.get(id))
  }
  function distinct(ids: readonly number[]) {
    return ids.every(i => keys.has(i)) && new Set(ids.map(i => keys.get(i))).size === ids.length
  }
  return { heroes, players, canEnter, isHero: (id: number) => keys.has(id), has, distinct }
}

export function printingId(c: RuntimeCard): string | undefined {
  // Core source numbers are printed numbers, NOT array indices.
  const n = c.source?.number
  if (typeof n === 'number') return 'MEC101-' + String(n).padStart(3, '0')
  return n || c.id
}

export function searchText(s: string): string {
  return titleKey(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export interface Entry extends Printing {
  readonly product: string
  readonly productName: string
  readonly runtime: number | null
  readonly identity: string
}

export class CardCatalog {
  readonly entries: readonly Entry[]
  readonly byPrint = new Map<string, Entry>()
  readonly byRuntime = new Map<number, Entry>()
  private readonly byTitle = new Map<string, Entry[]>()
  private readonly byVersion = new Map<string, Entry[]>()

  constructor(readonly products: readonly Product[], runtime: readonly RuntimeCard[]) {
    const active = new Map<string, number>()
    runtime.forEach((c, index) => {
      const id = printingId(c)
      if (!id) return // e.g. Orc Guard, created by a scenario
      if (active.has(id)) throw Error('Cetakan aktif ganda · ' + id)
      active.set(id, index)
    })
    for (const product of products) for (const card of product.cards) {
      const id = card.printId
      if (!id.startsWith(product.code + '-') || this.byPrint.has(id)
          || !Number.isInteger(card.quantity) || card.quantity < 1
          || (card.easy !== undefined && (!Number.isInteger(card.easy) || card.easy < 0 || card.easy > card.quantity)))
        throw Error('Cetakan tidak valid · ' + id)
      const index = active.get(id) ?? null
      const entry: Entry = { ...card, product:product.code, productName:product.name,
        identity:titleKey(card.name), runtime:index }
      this.byPrint.set(id, entry)
      if (index !== null) {
        const cardAtIndex = runtime[index]
        if (!cardAtIndex || cardAtIndex.type !== card.type ||
            titleKey(cardAtIndex.source?.name ?? cardAtIndex.name) !== entry.identity)
          throw Error('Pemetaan kartu lama tidak sesuai · ' + id)
        this.byRuntime.set(index, entry)
        active.delete(id)
      }
      this.add(this.byTitle, entry.identity, entry)
      this.add(this.byVersion, card.version, entry)
    }
    if (active.size) throw Error('Cetakan aktif tidak ditemukan · ' + [...active.keys()].join(', '))
    this.entries = [...this.byPrint.values()]
    for (const entry of this.entries) {
      const original = this.byPrint.get(entry.version)
      if (!original || original.version !== entry.version || original.identity !== entry.identity || original.type !== entry.type)
        throw Error('Versi kartu tidak sesuai · ' + entry.printId)
    }
  }

  private add(map: Map<string, Entry[]>, key: string, entry: Entry) {
    const rows = map.get(key)
    if (rows) rows.push(entry)
    else map.set(key, [entry])
  }

  related(entry: Entry): readonly Entry[] { return this.byTitle.get(entry.identity) ?? [] }
  copies(entry: Entry, products?: ReadonlySet<string>): number {
    return (this.byVersion.get(entry.version) ?? []).reduce((sum,c) =>
      sum + (!products || products.has(c.product) ? c.quantity : 0), 0)
  }
}
