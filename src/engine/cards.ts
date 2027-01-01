// This is the v1.3 runtime layout. A printed index may resolve to a reprint;
// u identifies a particular physical copy for the duration of this game.
export type CardType = 'Hero' | 'Ally' | 'Attachment' | 'Event' | 'Enemy'
  | 'Location' | 'Treachery' | 'Objective' | 'Objective-Ally' | 'Quest' | 'Campaign'
  | 'Ship-Objective' | 'Ship-Enemy' | 'Encounter Side Quest' | 'Player Side Quest' | 'Treasure'
export type Sphere = 'Leadership' | 'Tactics' | 'Spirit' | 'Lore' | 'Neutral' | 'Fellowship'
export type Seat = 0 | 1 | 2 | 3

export interface PrintedCard {
  readonly name: string
  readonly type: CardType
  readonly traits: readonly string[]
  readonly id?: string
  readonly unique?: boolean
  readonly sphere?: Sphere | null
  readonly cost?: number | 'X' | '-' | null
}

export interface Card extends PrintedCard {
  readonly i: number
  readonly u: number
  readonly owner?: Seat
  ctrl?: Seat | null
  r: number
  d: number
  p: number
  a: Card[]
  t: boolean
  b: Record<string, unknown>
  sh: Card[]
}

export function makeCard(
  session: { uid: number }, catalog: readonly PrintedCard[],
  reprints: Readonly<Partial<Record<number, number>>>, index: number
): Card {
  const printed = catalog[index]
  if (!Number.isInteger(index) || !printed) throw new RangeError('Kartu tidak dikenal · ' + index)
  return { ...printed, i: reprints[index] ?? index, u: ++session.uid,
    r: 0, d: 0, p: 0, a: [], t: false, b: {}, sh: [] }
}

// Payment previews stay pure. Only a resolved effect may change the pool.
export function changeResources(hero: Card, delta: number): void {
  const next = hero.r + delta
  if (!Number.isSafeInteger(next) || next < 0) throw Error('Perubahan bekal tidak sah · ' + hero.name)
  hero.r = next
}

export function forSeat(card: Card, seat: Seat): Card {
  return Object.assign(card, { owner: seat, ctrl: seat })
}

// Encounter cards have no controller in staging. Only ask for a seat when
// a player actually owns or controls the card in this window.
export function controllerOf(card: Card): Seat {
  if (card.ctrl == null) throw Error('Kartu tanpa pengendali · ' + card.name)
  return card.ctrl
}
export function ownerOf(card: Card): Seat {
  if (card.owner == null) throw Error('Kartu tanpa pemilik · ' + card.name)
  return card.owner
}
