import type { Seat } from './cards'
import type { SoloDecision, TeamDecision } from './decisions'
import type { Phase } from './table'

export type Prompt = SoloDecision<unknown> | TeamDecision<unknown>
type Steps = Generator<Prompt, void, number>
type Step = () => Steps

// Phase transitions expire effects from the preceding phase before any new steps.
interface Round {
  initialize(): void
  setup: Step
  transition(phase: Phase): Steps
  order(): readonly Seat[]
  live(seat: Seat): boolean
  resources: Step
  plan(seat: Seat): Steps
  quest: Step
  travel: Step
  encounter: Step
  combat: Step
  refresh: Step
  ending(error: unknown): boolean
  resolve: Step
  before?: Partial<Record<Phase, readonly Step[]>>
  after?: Partial<Record<Phase, readonly Step[]>>
}

export function* runGame(round: Round): Steps {
  round.initialize()
  function* planning(): Steps {
    for (const seat of round.order()) {
      if (round.live(seat)) yield* round.plan(seat)
    }
  }
  const steps: Record<Phase, Step> = {
    0: round.resources, 1: planning, 2: round.quest, 3: round.travel,
    4: round.encounter, 5: round.combat, 6: round.refresh
  }
  try {
    yield* round.setup()
    for (;;) {
      for (const phase of [0, 1, 2, 3, 4, 5, 6] as const) {
        yield* round.transition(phase)
        for (const step of round.before?.[phase] ?? []) yield* step()
        yield* steps[phase]()
        for (const step of round.after?.[phase] ?? []) yield* step()
      }
    }
  } catch (error) {
    if (!round.ending(error)) throw error
  }
  yield* round.resolve()
}
