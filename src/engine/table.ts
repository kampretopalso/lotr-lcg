import type { Card, Seat } from './cards'

export const phases = ['Bekal', 'Persiapan', 'Misi', 'Perjalanan',
  'Pertemuan', 'Pertempuran', 'Pemulihan'] as const
export type Phase = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface PlayerZones {
  deck: Card[]
  hand: Card[]
  bin: Card[]
  dead: Card[]
  iron: Card[]
}

export interface Player extends PlayerZones {
  threat: number
  out?: boolean
}

export interface TableZones {
  team: Card[]
  stage: Card[]
  fight: Card[]
  loc?: Card | null
  enc: Card[]
  ed: Card[]
  victory: Card[]
}

export type Zone = keyof PlayerZones | keyof TableZones
export interface Table extends TableZones {
  seed: number
  uid: number
  phase: Phase
  round: number
}

export type Solo = Table & Player
export interface Cooperative extends Table {
  first: Seat
  players: Player[]
}

export function setPhase(table: Table, next: Phase): void {
  if (!Number.isInteger(next) || !phases[next]) throw new RangeError('Fase tidak dikenal')
  table.phase = next
}

// The active location is on the table but outside staging.
export function field(table: TableZones): Card[] {
  return [...table.stage, ...table.fight, ...(table.loc ? [table.loc] : [])]
}

export function playerOrder(players: readonly Player[], from: number): Seat[] {
  if (players.length < 2 || players.length > 4) throw new RangeError('Perlu 2–4 pemain')
  // The legacy runner also passes lastSeat + 1 to find the next first player.
  const order: Seat[] = []
  const n = players.length
  const pivot = ((from % n) + n) % n
  for (let i = 0; i < n; i++) {
    const seat = (pivot + i) % n as Seat
    if (!players[seat]?.out) order.push(seat)
  }
  return order
}

export function netHits(power: number, armor: number): number {
  return Math.max(0, power - armor)
}

// Used only for required entries, e.g. an active seat or a printed card.
// Optional targets and empty piles are handled by the caller.
export function requiredAt<T>(items: readonly T[], index: number): T {
  const entry = items[index]
  if (entry === undefined) throw new RangeError('Indeks di luar daftar · ' + index)
  return entry
}
