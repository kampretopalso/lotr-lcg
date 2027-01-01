import { cardHooks } from "../engine/card-hooks"
export * from "./durin"
export * from "./lorien"
export * from "./starters"
export { O, B, M } from "./mirkwood/ids"
export * from "./core/setup"
export * from "./timing"
export * from "./play"
export * from "./core/targeting"
export * from "./core/quest"
export * from "./core/travel"
export * from "./core/engagement"
export * from "./core/departures"
export * from "./core/commitments"
export * from "./core/combat"
export * from "./core/responses"
import * as allies from "./core/allies"
import * as events from "./core/events"
import * as darkEvents from "./mirkwood/events"
import * as encounters from "./core/encounters"
import * as darkEncounters from "./mirkwood/encounters"
export { oathRules } from "./mirkwood/oath"
export { caveRules } from "./mirkwood/caves"
export { pathRules, initPaths, pathResolution } from "./mirkwood/paths"
import * as darkActions from "./mirkwood/actions"
import * as actions from "./core/actions"
import * as shadows from "./core/shadows"
import * as darkShadows from "./mirkwood/shadows"
// The local and simulation runners share immutable hooks, never a mutable table.
export const soloCards = Object.freeze({
  enter: cardHooks("enter", allies.solo),
  play: cardHooks("play", [...events.solo, ...darkEvents.solo]),
  reveal: cardHooks("reveal", [...encounters.solo, ...darkEncounters.solo]),
  action: cardHooks("action", [...actions.solo, ...darkActions.solo]),
  shadow: cardHooks("shadow", [...shadows.solo, ...darkShadows.solo])
})
export const teamCards = Object.freeze({
  enter: cardHooks("enter", allies.team),
  play: cardHooks("play", [...events.team, ...darkEvents.team]),
  reveal: cardHooks("reveal", [...encounters.team, ...darkEncounters.team]),
  action: cardHooks("action", [...actions.team, ...darkActions.team]),
  shadow: cardHooks("shadow", [...shadows.team, ...darkShadows.team])
})
