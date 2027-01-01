// Shared types for the offline runner. The build loads the typed rules bundle
// first, then the renderer and runner share the same top-level bindings.
declare const engineCore: typeof import('../engine') & { cardRules: typeof import('./index') }
declare function structuredClone<T>(value: T): T
type Seat = import('../engine').Seat
type Phase = import('../engine').Phase
type Step<T = void> = Generator<import('../engine').Prompt, T, number>
type Choice<T> = import('../engine').Option<T>
type Pass = boolean | null
type Log = (message: string, id?: number) => void
type Raise = (p: Seat, n: number, reason: string) => void
type Hit = (card: Unit, n: number, reason?: string) => Step<boolean>
type Order = () => Seat[]
type Decide = <T>(title: string, desc: string, opts: Choice<T>[]) => Step<T | null>
type SeatDecide = <T>(p: Seat, title: string, desc: string, opts: Choice<T>[]) => Step<T | null>
type Describe = (card: Unit) => string | undefined
type Preview = { panel?: string; kind?: string;[key: string]: unknown }
type Task = { id: number; text: string; label?: string; when?: () => boolean; button?: string; confirm?: boolean; run: () => Step<unknown> }
type TeamTask = Task & { p: Seat; target?: boolean; preview?: Preview }
type Mandatory = Task & { label: string }
type Loss = { c: Unit; p: Seat; hero: boolean }
type HistoryPoint = ReturnType<typeof roundPoint12>
type RoundLog = {
  round: number; phase: number; start: HistoryPoint; end?: HistoryPoint
  steps: { phase: number; point: HistoryPoint }[]
  events: { phase: number; type: string; i: number | undefined; p: Seat | null | undefined; n: number; source: string }[]
}
type Source = number | string
type Cause = [string, string, string?, number?]
type GameData = {
  catalog?: import('../engine').Product[]; cards: Print[]; oath: Print[]; caves: Print[]; paths: Print[]
  meta: { encounter_decks: Record<string, { sets: string[]; copies_normal: number }> }
}
declare const data: GameData
type Printed = import('../engine').PrintedCard
interface Print extends Printed {
  readonly printId?: string
  attack?: number; defense?: number; willpower?: number; threat?: number; category?: string; scenario?: string | null; encounter_set?: string | null; effect_summary: string; shadow_summary?: string | null
  cost?: number | 'X' | null; threat_cost?: number; quest_points?: number; victory_points?: number
  engagement_cost: number; hit_points: number; copies?: number; easy?: number; icon?: string
}
interface Unit extends Print {
  readonly i: number; readonly u: number; readonly owner?: Seat; ctrl?: Seat | null
  a: Unit[]; sh: Unit[]; b: Record<string, unknown> & { times?: number; feint?: Seat | boolean; blockSource?: string }
  r: number; d: number; t: boolean; p: number; q?: boolean; used?: boolean; done?: boolean
  temp?: boolean; boost?: boolean; hit?: boolean; eng?: boolean; guard?: Unit | null
  entered?:number; guideRound?:number; usedRound?:number; celeborn?:number
  backing?: Unit; song?: number; transfer?: number; rush: number; support: number; hitBy: Seat[]
}
interface AttackContext {
  extra: number; wolves: Unit[]; riders: Unit[]; ignore?: boolean; oathRepeat?: number | true
  oathReturn?: boolean; returnOnKill?: boolean; threatOnHit?: number | true
}
interface Participant {
  engagedRound?:number; treePhase?:number
  hand: Unit[]; bin: Unit[]; deck: Unit[]; iron: Unit[]; dead: Unit[]; threat: number; out?: boolean; eowyn?: boolean; together?: boolean
}
interface Pool {
  high?: number; spent?: number[][]; hosts?: number[]; adapt: number[]; used: number[]; burdens: number[]; tokens: number; waste: number[]; ranger: number[]
}
interface Chapter {
  sc: number; round: number; dead: number[]; stage: number; threat: number | number[]; penalty: number
  heroes: number[] | number[][]; points: number; paths?: Pool; gained?: number[]; injuries?: number[][]; cards?: number; attempt?: number
}
interface Campaign {
  durin?: boolean; lorien?: boolean
  id: string; full?: boolean; mini?: boolean; legacy?: boolean; legacyFrom?: string; rangerFrom?: string
  heroes: number[]; fallen: number[]; penalty: number; personal?: number[]; items: [number, number][]; log: Chapter[]
  support: boolean; include?: boolean; reward?: boolean; completed?: boolean; tied?: boolean
  burden: number | null; prison: number | null; paths?: Pool
}
interface Config {
  sc: number; first: Seat; seed: number; easy: boolean; detail?: boolean; camp: Campaign; party?: number[]
  seats: { ids: number[]; list: number[]; support?: boolean }[]; list: number[]; d: number; build?: string
  customName?: string; attempt?: number; explain?: boolean; lesson?: boolean; lesson8?: boolean
}
interface GameState extends Participant, AttackContext {
  discountPhase?:number
  cfg: Config; sc: number; seed: number; uid: number; first: Seat; players: Participant[]; d: number; easy: boolean
  team: Unit[]; stage: Unit[]; fight: Unit[]; enc: Unit[]; ed: Unit[]; victory: Unit[]; loc: Unit | null
  phase: Phase; round: number; q: number; bonus: number; progress: number; setting: boolean; campaign: boolean
  log: ({ msg: string; i?: number | undefined; r: number; p: number } | string)[]; fx: unknown[]; end?: { win: boolean; msg: string } | null
  paths: Pool; cave: { placed: number; round: number; lost?: boolean }; prison: Unit | null; mendor: Unit | null; oathTroop: Unit | null
  allyPlayed?: boolean; fog?: number; lostPrisoner?: boolean; mendorOffered?: boolean; offered?: boolean
  scar?: boolean; spears?: boolean; support?: boolean; together?: boolean; trollHit?: Unit | null; valorGiven: number
  wolf: Unit | null; attacking: Unit | null; tracing?: boolean; batch: number; causes: Cause[]; traces: unknown[]
  previous?: ReturnType<typeof publicState>
}
type Driver = Omit<Parameters<typeof engineCore.runGame>[0], 'initialize' | 'setup' | 'ending' | 'resolve'> & {
  init: (cfg: Config) => void; opening: (cfg: Config) => Step; watch: () => Step; paths: { resolve: () => Step }
}
interface DamageOps {
  log: Log; wound: (c: Unit, n: number, source: string) => void; leave: (c: Unit) => Step; remove: (c: Unit) => Step
  end: (win: boolean, msg: string) => void; eliminate: () => void; order: Order; raise: Raise; decide: SeatDecide
  advance: () => Step; valor: (c: Unit) => Step; responses: (losses: Loss[], gloin: Unit | undefined, n: number) => Step
}
interface ScenarioOps {
  players: Order; seat: (p: Seat) => Participant; log: Log; raise: Raise; hit: Hit
  pick: typeof soloScenarioPick
  yes: (p: Seat, title: string, desc: string, button?: string) => Step<Pass>
  progress: (n: number, l?: Unit | null) => Step; reveal: (c?: Unit) => Step
}
interface OathOps extends ScenarioOps {
  discarded(p:Seat,cards:Unit[]):Step
  engage: (c: Unit, p: Seat) => Step; discard: (c: Unit) => Step; remove: (c: Unit) => Step
  advance: () => Step; enter: (p: Seat, c: Unit, bin: Unit[]) => Step; draw: (p: Seat, n: number) => void
}
interface CaveOps extends ScenarioOps {
  discarded(p:Seat,cards:Unit[]):Step
  choose: (p: Seat, title: string, desc: string, opts: [string, number][]) => Step<number | null>
  attach: (h: Unit, a: Unit) => Step; enter: (p: Seat, c: Unit) => Step; leave: (h: Unit) => Step
  finish: (ok: boolean, msg: string) => void; mendor: () => Step
}
interface PathOps extends ScenarioOps {
  choice: (p: Seat, title: string, desc: string, a: string, b: string) => Step<Pass>
  make: (i: number, p: Seat) => Unit; attach: (h: Unit, a: Unit) => Step; detach: (a: Unit) => Step
  heal: (c: Unit, n: number) => void; draw: (p: Seat, n: number) => void
}
type SoloAPI = typeof soloAPI
type TeamAPI = typeof teamAPI
type SharedAPI = typeof sharedAPI
type MirkwoodAPI = typeof mirkwoodAPI
type EntryMode = 'play' | 'effect' | 'sneak' | 'return'
type HookContext = {
  enter: { c: Unit; mode: EntryMode }
  play: { c: Unit; k: Unit; n: number; i: number }
  action: { c: Unit; h: Unit }
  reveal: { c: Unit; i: number; flags: { keep: boolean; surge: boolean } }
  shadow: { s: Unit; e: Unit; defs: Unit[]; un: boolean }
}
type TeamContext = {
  enter: HookContext['enter'] & { p: Seat; t: string }
  play: HookContext['play'] & { p: Seat; j: Seat; h: Unit; s: Participant; t: string }
  action: HookContext['action'] & { p: Seat; i: number; s: Participant; t: string }
  reveal: HookContext['reveal'] & { t: string; first: Seat; ps: Seat[] }
  shadow: { s: Unit; e: Unit; defs: Unit[]; u: boolean; p: Seat; i: number; t: string; ctx: AttackContext }
}
type Hooks<Mode extends 'solo' | 'team', K extends keyof HookContext> =
  import('../engine/card-hooks').Group<Mode extends 'solo' ? SoloAPI : TeamAPI,
    { S: GameState } & (Mode extends 'solo' ? HookContext : TeamContext)[K]>[]
