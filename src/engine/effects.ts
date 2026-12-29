import type { Card, PrintedCard, Seat } from './cards'
import type { Prompt } from './flow'
import type { Modifier } from './statistics'

type Origin = 'player' | 'encounter' | 'framework'
type Effect = 'damage' | 'combatDamage' | 'attach' | 'cancelReveal' | 'cancelShadow' | 'attack' | 'defend' | 'draw'
export interface Protection {
  cannot?: readonly Effect[]
  immune?: readonly Origin[]
}

// "Cannot" is absolute. Immunity applies only to matching sources on this
// particular target, never by inheritance from the host to its attachments.
export function permits(target: Protection, effect: Effect, origin: Origin) {
  return !target.cannot?.includes(effect) && !target.immune?.includes(origin)
    && !(effect === 'combatDamage' && target.cannot?.includes('damage'))
}
export function applicable(target: Protection, mods: readonly Modifier[]) {
  return mods.filter(m => !m.origin || !target.immune?.includes(m.origin))
}

export function restrictions(c: Card, chiefVulnerable: boolean): Protection {
  const cannot: Effect[] = []
  if (c.i === 165 && !chiefVulnerable) cannot.push('damage')
  if ([109,153,165,168].includes(c.i)) cannot.push('attach')
  if (c.b.noCombat) cannot.push('combatDamage')
  if (c.i === 196 || c.i === 222 || c.a.some(a => a.i === 115)) cannot.push('attack','defend')
  if (c.a.some(a => a.i === 32)) cannot.push('attack')
  const immune = c.b.immune
  return Array.isArray(immune) ? {cannot, immune} : {cannot}
}

export function canCancel(id: number, shadow: boolean, activeLocation?: number) {
  if (activeLocation === 144) return false
  return permits(id === 158 ? {cannot:['cancelReveal']} : {},
    shadow ? 'cancelShadow' : 'cancelReveal','player')
}

// Apply only the last replacement. A prohibited or canceled occurrence
// never reaches replacement resolution.
export function outcome<T>(initial: T, replacements: readonly T[], blocked = false): T | undefined {
  if (blocked) return undefined
  return replacements.length ? replacements[replacements.length - 1] : initial
}
export function drawOutcome(n: number, activeLocation: number | undefined, shackles: number) {
  if (n <= 0) return 'none'
  return outcome<'draw' | 'discard'>('draw', shackles ? ['discard'] : [], activeLocation === 86) ?? 'blocked'
}

export function changeControl(c: Card, seat: Seat) {
  c.ctrl = seat
  for (const a of c.a) changeControl(a,seat)
}

type Runtime = Omit<Card,'type'|'traits'> & {type: PrintedCard['type']; traits: readonly string[]}
export function asAttachment(c: Runtime) {
  c.type = 'Attachment'
  if ([79,112,178].includes(c.i)) c.traits = ['Condition']
  if (c.i === 181) c.traits = ['Adaptation']
}
export function restorePrinted(c: Runtime, original: PrintedCard) {
  c.type = original.type
  c.traits = original.traits
}
export function expire(cards: readonly (Card & {rush?: number; support?: number; song?: number; celeborn?:number})[], duration: 'phase' | 'round') {
  for (const card of cards) {
    if (duration === 'phase') card.b = {}
    else { card.rush = 0; card.support = 0; delete card.song; delete card.celeborn }
  }
}
export function addPhaseModifier(c: Card, key: string, amount: number, source: string, origin?: Origin) {
  if (origin) {
    const origins = (c.b.origins ??= {}) as Record<string, Origin>
    origins[source] = origin
  }
  c.b[key] = Number(c.b[key] ?? 0) + amount
  const sources = (c.b.sources ??= {}) as Record<string, Record<string, number>>
  const group = sources[key] ??= {}
  group[source] = (group[source] ?? 0) + amount
}

type Steps<T> = Generator<Prompt,T,number>
// Cancel is an interrupt. Once accepted no other player may cancel that effect.
export function* cancelWindow(
  seats: readonly Seat[], attempt: (seat: Seat) => Steps<boolean>,
  replace: (seat: Seat) => Steps<boolean>
): Steps<'cancel' | 'replace' | 'resolve'> {
  for (const seat of seats) {
    if (yield* attempt(seat)) return 'cancel'
    if (yield* replace(seat)) return 'replace'
  }
  return 'resolve'
}

type Task = { when?: () => boolean; timing?: 'when' | 'after' }
export function* forced<T extends Task>(tasks: readonly T[], choose: (active:T[]) => Steps<T>, run: (t:T) => Steps<void>): Steps<void> {
  // Freeze the triggering set once, including effects whose source later leaves.
  const queue = tasks.filter(t => !t.when || t.when())
  for (const timing of ['when','after'] as const) {
    const left = queue.filter(t => (t.timing ?? 'after') === timing)
    while (left.length) {
      const t = left.length === 1 ? left[0]! : yield* choose(left)
      const i = left.indexOf(t)
      if (i < 0) throw Error('Efek wajib tidak tersedia')
      left.splice(i,1)
      yield* run(t)
    }
  }
}

interface ResponseWindow<T> {
  order(): readonly Seat[]
  next(seat: Seat): Seat
  choose(seat: Seat, eligible:T[]): Steps<T | null | undefined>
  run(task:T, seat:Seat): Steps<boolean | void>
}
export function* responses<T extends Task & {p?: Seat}>(tasks: readonly T[], window: ResponseWindow<T>): Steps<void> {
  for (const timing of ['when','after'] as const) {
    const left = tasks.filter(t => (t.timing ?? 'after') === timing)
    let seat = window.order()[0], passes = 0
    while (left.length && seat !== undefined && passes < window.order().length) {
      if (!window.order().includes(seat)) seat = window.next(seat)
      const eligible = left.filter(t => (t.p ?? 0) === seat && (!t.when || t.when()))
      const choice = eligible.length ? yield* window.choose(seat,eligible) : null
      if (choice && !eligible.includes(choice)) throw Error('Respons tidak tersedia')
      if (choice && (yield* window.run(choice,seat)) !== false) {
        left.splice(left.indexOf(choice),1)
        passes = 0
      } else passes++
      seat = window.next(seat)
    }
  }
}
