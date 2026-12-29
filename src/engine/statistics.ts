import type { Card } from './cards'
import { applicable, restrictions } from './effects'

export type Stat = 'willpower' | 'attack' | 'defense' | 'hit_points' | 'threat'
export interface Modifier {
  source: string
  amount: number
  operation?: 'add' | 'scale' | 'set'
  origin?: 'player' | 'encounter'
}
export function calculate(base: number, modifiers: readonly Modifier[]) {
  let sum = base, scale = 1, fixed: number | undefined
  for (const m of modifiers) {
    if (m.operation === 'set') fixed = m.amount
    else if (m.operation === 'scale') scale *= m.amount
    else sum += m.amount
  }
  return Math.max(0, Math.ceil(fixed ?? (sum * scale)))
}

type Unit = Card & Partial<Record<Stat, number | 'X' | null>> & {
  rush?: number
  support?: number
  song?: number
  celeborn?: number
  b: {sources?: Record<string, Record<string, number>>; origins?: Record<string, 'player' | 'encounter'>}
}
export interface StatContext {
  stage: readonly Unit[]
  fight: readonly Unit[]
  team: readonly Unit[]
  caveStage: number
  goblins: boolean
  fog: number
  modern: boolean
  target?: Unit | undefined
  defenders?: readonly Unit[] | undefined
}
function count(c: Unit, id: number) {
  let total = 0
  for (const a of c.a) if (a.i === id) total++
  return total
}
export function hasTrait(c: Unit, trait: string) {
  return c.traits.includes(trait) || (trait === 'Gondor' && count(c, 19) > 0)
}

export function troopBonus(c: Unit, ctx: StatContext) {
  return c.i !== 153 && ctx.goblins && ctx.fight.includes(c) && hasTrait(c,'Goblin')
    && ctx.fight.some(e => e.i === 153 && e.ctrl === c.ctrl) ? 1 : 0
}

export function spiderBonus(c: Unit, ctx: StatContext) {
  if (c.i !== 142 || !ctx.fight.includes(c)) return 0
  return ctx.team.filter(h => h.ctrl === c.ctrl && (h.t || ctx.defenders?.includes(h))).length
}

// Keep the source ledger and numeric total together. No cached derived stats:
// removing a card, changing control or choosing a defender changes the next read.
export function statistic(c: Unit, stat: Stat, ctx: StatContext) {
  const printed = c[stat]
  let base = typeof printed === 'number' ? printed : 0
  const mods: Modifier[] = []
  function add(source: string, amount = 0, origin: 'player' | 'encounter' = 'player') {
    if (amount) mods.push({source, amount, origin})
  }
  function temporary(key: string) {
    const sources = c.b.sources?.[key]
    if (!sources) {
      add('Efek fase', Number(c.b[key] ?? 0))
      return
    }
    let named = 0
    for (const [name, amount] of Object.entries(sources)) {
      add(name, amount, c.b.origins?.[name])
      named += amount
    }
    add('Efek fase', Number(c.b[key] ?? 0) - named)
  }
  if (c.i === 165 && (stat === 'attack' || stat === 'defense' || stat === 'threat')) base = ctx.caveStage
  if ((stat === 'attack' || stat === 'willpower') && hasTrait(c,'Dwarf') &&
      ctx.team.some(h => h.i === 190 && !h.t) && ctx.team.some(h=>h.u===c.u)) add('Dáin Ironfoot',1)
  if (stat === 'attack' || stat === 'willpower' || stat === 'defense') { add("Durin's Song", c.song); add('Celeborn',c.celeborn) }
  switch (stat) {
    case 'hit_points':
      if (c.i === 166) base = 4
      add('Citadel Plate', 4 * count(c,54))
      break
    case 'willpower':
      add('Celebrían’s Stone', 2 * count(c,20))
      add('The Favor of the Lady', count(c,69))
      add('Dark Knowledge', -count(c,34))
      temporary('w')
      break
    case 'attack':
      add('Spiders of Mirkwood', spiderBonus(c,ctx), 'encounter')
      add('Goblin Troop', troopBonus(c,ctx), 'encounter')
      if (c.i === 3) add('Luka Gimli', c.d)
      if (c.i === 81) add('Token Ufthak', 2 * c.r, 'encounter')
      add('Bow of the Galadhrim',count(c,247)*(ctx.target && (!ctx.fight.includes(ctx.target)||(ctx.target.ctrl??0)!==(c.ctrl??0))?2:1))
      add('Dwarven Axe', count(c,55) * (hasTrait(c,'Dwarf') ? 2 : 1))
      if (ctx.target && hasTrait(ctx.target,'Orc')) add('Blade of Gondolin', count(c,53))
      if (c.i === 8 && ctx.target && ctx.target.i !== 166 && ctx.stage.includes(ctx.target)) add('Dúnhere', 1)
      add('Forest Spider', c.rush, 'encounter')
      temporary('x')
      break
    case 'defense':
      if (c.i === 166) base = threatValue(c,ctx)
      add('Goblin Troop', troopBonus(c,ctx), 'encounter')
      temporary('f')
      break
    case 'threat':
      if (c.i === 145) base = ctx.stage.filter(a => a.type === 'Location').length
      if (ctx.caveStage && hasTrait(c,'Dark') && (!ctx.modern || c.type === 'Location')) {
        add('Branching Paths',ctx.stage.filter(l => l.i === 172).length, 'encounter')
      }
      if (ctx.fog && c.type === 'Location' && ctx.stage.some(l => l.u === c.u)) add('Treacherous Fog',ctx.fog, 'encounter')
      add('Power in the Earth',-count(c,70))
      temporary('r')
      if (!ctx.modern && c.b.zero) mods.push({source:'Ancaman area',operation:'set',amount:0})
      break
  }
  if (stat === 'attack' || stat === 'defense' || stat === 'willpower') add('Mendor’s Support',c.support)
  const active = c.b.immune ? applicable(restrictions(c,false),mods) : mods
  return {base, mods:active, value:calculate(base,active)}
}

function threatValue(c: Unit, ctx: StatContext): number {
  return statistic(c,'threat',ctx).value
}
