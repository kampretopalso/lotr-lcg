import type { Card } from './cards'
import { statistic, type StatContext } from './statistics'
import { netHits } from './table'

// Only Dáin's ready status changes other participants' contributions.
// Don't exhaust the live card or apply any optional responses here.
function afterExhaustion(ctx:StatContext, exhausted:readonly Card[]) {
  const dain=exhausted.find(h=>h.i===190 && !h.t)
  if(!dain)return ctx
  return {...ctx,team:ctx.team.map(h=>h.u===dain.u?{...h,t:true}:h)}
}

// A card option needs just that participant's stat, not a second full score.
export function contributionAfter(ctx:StatContext, card:Card, stat:'willpower'|'attack', exhausted:Card[]) {
  return statistic(card,stat,afterExhaustion(ctx,exhausted)).value
}

const total=(values:number[])=>values.reduce((a,b)=>a+b,0)

export function questBalance(ctx:StatContext, team:Card[], exhausted:Card[], opposition:number) {
  const projected=afterExhaustion(ctx,exhausted)
  const values=team.map(h=>statistic(h,'willpower',projected).value)
  const force=total(values), delta=force-opposition
  return {values,force,opposition,delta,raise:Math.max(0,-delta)}
}

export function strikeStrength(ctx:StatContext, team:Card[], project:boolean, bonus=0) {
  const board=project?afterExhaustion(ctx,team):ctx
  const values=team.map(h=>statistic(h,'attack',board).value)
  return {values,power:total(values)+bonus}
}

export function combatTotals(power:number,armor:number,blocked=false) {
  return {power,armor,hits:blocked?0:netHits(power,armor),blocked}
}

// Before the flip, project exhaustion of the declared defenders. After it,
// use their actual states, including any characters readied by another effect.
// No shadow card or deck is an input to this calculation.
export function defenseTotals(ctx:StatContext, enemy:Card, guards:Card[],
  resolved?:{extra:number;ignore?:boolean}) {
  const board=resolved?ctx:{...ctx,defenders:guards}
  const power=statistic(enemy,'attack',board).value+(resolved?.extra??0)
  const values=guards.map(h=>resolved?.ignore?0:statistic(h,'defense',ctx).value)
  return {...combatTotals(power,total(values)),values}
}

export function woundResult(hits:number,before:number) {
  return {before,after:Math.max(0,before-hits),overkill:Math.max(0,hits-before)}
}
