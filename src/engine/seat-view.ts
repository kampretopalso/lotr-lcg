import type { Card, Seat } from './cards'
import type { Solo, Cooperative } from './table'
import type { Prompt } from './flow'

export type State = (Solo | Cooperative) & {
  q: number
  progress: number
  end?: {win: boolean; msg: string} | null
}

function face(c: Card) {
  return { i: c.i, u: c.u, name: c.name, type: c.type, ctrl: c.ctrl,
    damage: c.d, exhausted: c.t, resources: c.r, progress: c.p, shadows: c.sh.length,
    attachments: c.a.map(a => ({ i: a.i, u: a.u, name: a.name })) }
}

function activeHand(state: State, prompt: Prompt | undefined, viewer: Seat | null) {
  if (!prompt || state.end || viewer === null || viewer !== (prompt.p ?? 0)) return []
  return 'players' in state ? state.players[viewer]?.hand ?? [] : state.hand
}

export function inVisibleHand(state: State, prompt: Prompt | undefined, viewer: Seat | null, uid: number) {
  return activeHand(state, prompt, viewer).some(c => c.u === uid)
}

// A physical copy keeps its own option even when two copies share a title.
export function handView(state: State, prompt: Prompt | undefined, viewer: Seat | null) {
  if (!prompt) return []
  const hand = activeHand(state, prompt, viewer)
  const selected = (prompt as Prompt & {sel?: Card[]}).sel
  return hand.map(c => ({
    ...face(c), owner: c.owner, printId: (c as Card & {printId?: string}).printId ?? c.id,
    option: prompt.opts.findIndex(o => o.c === c), selected: !!selected?.includes(c)
  }))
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
    hand: handView(state, prompt, viewer),
    decision: present && prompt ? {
      title: prompt.title, desc: prompt.desc,
      options: prompt.opts.map(o => ({ label: o.label, sub: o.sub }))
    } : null
  }
}
