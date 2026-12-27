import type { PrintedCard, Seat } from './cards'

// Option values can contain live objects. Only the selected index goes into a
// v1.3 replay. Keep the prompt itself local to the running generator.
export interface Option<T> {
  label: string
  v: T
  c: PrintedCard | null | undefined
  sub: string | undefined
}

interface Decision<T> {
  title: string
  desc: string
  opts: readonly Option<T>[]
}
export type SoloDecision<T> = Decision<T> & { mode: string; p?: never }
export type TeamDecision<T> = Decision<T> & { p: Seat; mode?: string }

export function option<T>(label: string, v: T, c?: PrintedCard | null, sub?: string): Option<T> {
  return { label, v, c, sub }
}

export function answer<T>(prompt: SoloDecision<T> | TeamDecision<T>, index: number): T {
  const selected = Number.isInteger(index) ? prompt.opts[index] : undefined
  if (!selected) {
    throw new Error(prompt.p === undefined
      ? 'Pilihan tidak tersedia di ' + prompt.title + ' #' + index
      : 'Pilihan tidak valid · ' + prompt.title)
  }
  return selected.v
}
