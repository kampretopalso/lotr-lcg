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

// The same strict project compiles the offline runner and the card handlers.
// These expressions are type checks only and never enter the HTML bundle.
export function effectContracts(state: GameState, unit: Unit, api: TeamAPI) {
  const context: TeamContext['action'] & {S:GameState} = {
    S:state, c:unit, h:unit, p:0, s:state.players[0]!, i:unit.i, t:unit.name
  }
  teamCards.action.run(unit.i, api, context)
  // @ts-expect-error A cooperative action must identify a player at the table.
  teamCards.action.run(unit.i, api, {...context, p:4})
  // @ts-expect-error An action cannot be passed off as a shadow resolution.
  teamCards.shadow.run(unit.i, api, context)
  // @ts-expect-error A card title cannot be the Hill Troll attack flag.
  api.hurt2(unit, 1, 'Shadow Key')
  // @ts-expect-error An effect cannot rewrite the printed identity of a copy.
  unit.i = 42
}
