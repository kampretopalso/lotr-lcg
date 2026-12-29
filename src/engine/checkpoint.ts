import type { Prompt } from './flow'

// Older saves omit some markers. Check only what the writer recorded.
export interface Bookmark {
  rules?: number
  hist?: number[]
  round?: number
  phase?: number
  win?: boolean | null
  outcome?: string
  prep?: {sc: number}
  rest?: {sc: number}
}
interface Position {
  round: number
  phase: number
  sc: number
  end?: {win: boolean} | null
}

export function verifyPosition(state: Position, file?: Bookmark) {
  if (!file) return
  const outcome = state.end ? state.end.win ? 'won' : 'lost' : 'playing'
  if ((file.outcome != null && file.outcome !== outcome) ||
      (file.round != null && file.round !== state.round) ||
      (file.phase != null && file.phase !== state.phase) ||
      ('win' in file && file.win !== (state.end?.win ?? null))) {
    throw Error('Ronde, fase, atau hasil tidak cocok dengan riwayat pilihan. Simpanan asli tetap ada.')
  }
  const between = file.prep || file.rest
  if (between && (!state.end?.win || between.sc !== state.sc + 1)) {
    throw Error('Progres kampanye tidak cocok dengan bab yang dimenangkan.')
  }
}

export function replay(next: (index?: number) => IteratorResult<Prompt, void>, history: readonly number[]) {
  if (!Array.isArray(history)) throw Error('Riwayat pilihan tidak lengkap.')
  let turn = next()
  for (const [i, k] of history.entries()) {
    if (turn.done || !Number.isInteger(k) || !turn.value.opts[k]) {
      throw Error('Pilihan ke-' + (i + 1) + ' tidak sesuai. Simpanan asli tetap ada.')
    }
    turn = next(k)
  }
  return turn.done ? undefined : turn.value
}
