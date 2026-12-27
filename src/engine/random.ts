// The constants, unsigned wrap and number of draws are part of legacy saves.
export interface RandomState { seed: number }

export function nextSeed(seed: number): number {
  return (Math.imul(1664525, seed) + 1013904223) >>> 0
}

export function random(state: RandomState): number {
  state.seed = nextSeed(state.seed)
  return state.seed / 4294967296
}

export function shuffle<T>(state: RandomState, items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random(state) * (i + 1))
    // Both positions are within this dense deck, including a possible self-swap.
    const last = items[i]!
    items[i] = items[j]!
    items[j] = last
  }
  return items
}
