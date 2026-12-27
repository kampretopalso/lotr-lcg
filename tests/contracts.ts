import { answer, option, setPhase } from '../src/engine'
import type { Card, Cooperative, SoloDecision, TeamDecision, Zone } from '../src/engine'

// Compiled only. A widening of the allowed types will invalidate @ts-expect-error.
export function contracts(table: Cooperative, instance: Card): void {
  const zone: Zone = 'hand'
  const request: TeamDecision<Card> = {
    p: table.first, title: 'Pilih', desc: zone, opts: [option('Kartu', instance, instance)]
  }
  const selected: Card = answer(request, 0)
  selected.ctrl = 3
  // @ts-expect-error The owner cannot change with control.
  selected.owner = 0
  // @ts-expect-error No fifth player in one game.
  request.p = 4
  // @ts-expect-error Numbered phases run from 0 through 6.
  setPhase(table, 7)
  // @ts-expect-error A solo prompt has no seat.
  const solo: SoloDecision<Card> = { ...request, mode: 'list' }
  // @ts-expect-error A boolean choice cannot be resolved as a card.
  solo.opts = [option('Ya', true)]
  // @ts-expect-error An arbitrary string is not a zone.
  const invalid: Zone = 'other'
  void invalid
}
