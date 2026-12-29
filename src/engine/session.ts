import type { Seat } from './cards'
import type { Prompt } from './flow'
import { answer } from './decisions'
import { seatView, type State } from './seat-view'

type Turn = IteratorResult<Prompt, void>

// An iterator is trusted by the local renderer and replay reader. Independent
// callers receive only viewFor/respond via openSession, never raw prompt values.
export function createSession(
  turns: Generator<Prompt, void, number>,
  resume: (state: State | undefined, step: () => Turn) => { state: State; result: Turn }
) {
  let state: State | undefined
  let pending: Prompt | undefined
  let busy = false
  let finished = false
  function next(index?: number): Turn {
    if (busy) throw new Error('Keputusan sedang diproses')
    if (finished) return { done: true, value: undefined }
    // Reject invalid input before advancing, so the original decision survives.
    if (pending) answer(pending, index ?? -1)
    busy = true
    try {
      const turn = resume(state, () => index === undefined ? turns.next() : turns.next(index))
      state = turn.state
      finished = !!turn.result.done
      pending = turn.result.done ? undefined : turn.result.value
      return turn.result
    } finally {
      busy = false
    }
  }
  function respond(seat: Seat, index: number) {
    if (!pending || (pending.p ?? 0) !== seat) throw new Error('Bukan giliran pemain ini')
    return next(index)
  }
  function position() {
    if (!state) throw new Error('Sesi belum dimulai')
    return state
  }
  function viewFor(seat: Seat | null) {
    return seatView(position(), pending, seat)
  }
  return {next, respond, viewFor, position, get prompt() { return pending }}
}
