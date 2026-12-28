import type { Card, Seat } from './cards'
import type { Solo, Cooperative } from './table'
import type { Prompt } from './flow'
import { answer } from './decisions'

type State = (Solo | Cooperative) & {
  q: number
  progress: number
  end?: {win: boolean; msg: string} | null
}
type Turn = IteratorResult<Prompt, void>

function face(c: Card) {
  return { i: c.i, u: c.u, name: c.name, type: c.type, ctrl: c.ctrl,
    damage: c.d, exhausted: c.t, resources: c.r, progress: c.p, shadows: c.sh.length,
    attachments: c.a.map(a => ({ i: a.i, u: a.u, name: a.name })) }
}

// The renderer needs card identity for highlights and click targets. The
// public API below copies the faces instead of sharing these references.
function visibleHand(state: State, prompt: Prompt | undefined, viewer: Seat | null) {
  if (!prompt || viewer === null || viewer !== (prompt.p ?? 0)) return []
  return 'players' in state ? state.players[viewer]?.hand ?? [] : state.hand
}

// Explicit allowlist. Never serialize the generator's option values, decks,
// shadow faces, history or config, even when the receiving seat is active.
export function seatView(state: State, prompt: Prompt | undefined, viewer: Seat | null) {
  const players = 'players' in state ? state.players : [state]
  if (viewer !== null && (!Number.isInteger(viewer) || !players[viewer])) {
    throw new RangeError('Pemain tidak terdaftar')
  }
  const active = prompt ? prompt.p ?? 0 : null
  const present = viewer !== null && viewer === active
  return {
    round: state.round, phase: state.phase, first: 'first' in state ? state.first : 0,
    quest: state.q, progress: state.progress, active,
    end: state.end ? {win: state.end.win, msg: state.end.msg} : null,
    players: players.map(p => ({ threat: p.threat, out: !!p.out,
      handCount: p.hand.length, deckCount: p.deck.length, discardCount: p.bin.length + p.dead.length })),
    team: state.team.map(face), staging: state.stage.map(face), enemies: state.fight.map(face),
    location: state.loc ? face(state.loc) : null,
    hand: visibleHand(state, prompt, viewer).map(face),
    decision: present && prompt ? {
      title: prompt.title, desc: prompt.desc,
      options: prompt.opts.map(o => ({ label: o.label, sub: o.sub }))
    } : null
  }
}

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
  function viewFor(seat: Seat | null) {
    if (!state) throw new Error('Sesi belum dimulai')
    return seatView(state, pending, seat)
  }
  function handFor(seat: Seat | null) {
    return state ? visibleHand(state, pending, seat) : []
  }
  return {next, respond, viewFor, handFor}
}
