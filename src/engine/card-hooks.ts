import type { Prompt } from './flow'

export type Trigger = 'enter' | 'play' | 'action' | 'reveal' | 'shadow'
type Handler<A, C> = (api: A, context: C) => Generator<Prompt, unknown, number>
export type Group<A, C> = readonly [readonly number[], Handler<A, C>]

// A hook belongs to the canonical runtime index, never the display name or
// physical copy. A card can register several triggers but only once per window.
export function cardHooks<A, C>(trigger: Trigger, groups: readonly Group<A, C>[]) {
  const hooks = new Map<number, Handler<A, C>>()
  for (const [ids, resolve] of groups) {
    if (!ids.length || typeof resolve !== 'function') throw new TypeError('Efek kartu tidak lengkap')
    for (const id of ids) {
      if (!Number.isInteger(id) || id < 0 || hooks.has(id)) {
        throw new Error('Registrasi efek tidak valid · ' + trigger + ' #' + id)
      }
      hooks.set(id, resolve)
    }
  }
  return Object.freeze({
    ids: Object.freeze([...hooks.keys()].sort((a,b) => a-b)),
    has: (id: number) => hooks.has(id),
    run(id: number, api: A, context: C) {
      const resolve = hooks.get(id)
      if (resolve) return resolve(api,context)
      if (trigger === 'play' || trigger === 'action') {
        throw new Error('Efek belum diterapkan · ' + trigger + ' #' + id)
      }
      return [] // Optional trigger with no effect on this card.
    }
  })
}
