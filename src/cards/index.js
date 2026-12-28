import { cardHooks } from "../engine/card-hooks"
export { O, B, M } from "./mirkwood/ids.js"
export * from "./core/setup.js"
export * from "./timing.js"
export * from "./core/targeting.js"
export * from "./core/quest.js"
export * from "./core/travel.js"
export * from "./core/engagement.js"
export * from "./core/departures.js"
export * from "./core/commitments.js"
export * from "./core/combat.js"
export * from "./core/responses.js"
import * as allies from "./core/allies.js"
import * as events from "./core/events.js"
import * as darkEvents from "./mirkwood/events.js"
import * as encounters from "./core/encounters.js"
import * as darkEncounters from "./mirkwood/encounters.js"
export { oathRules } from "./mirkwood/oath.js"
export { caveRules } from "./mirkwood/caves.js"
export { pathRules, initPaths, pathResolution } from "./mirkwood/paths.js"
import * as darkActions from "./mirkwood/actions.js"
import * as actions from "./core/actions.js"
import * as shadows from "./core/shadows.js"
import * as darkShadows from "./mirkwood/shadows.js"

// The local and simulation runners share immutable hooks, never a mutable table.
function compile(mode) {
  return Object.freeze({
    enter: cardHooks("enter", allies[mode]),
    play: cardHooks("play", [...events[mode], ...darkEvents[mode]]),
    reveal: cardHooks("reveal", [...encounters[mode], ...darkEncounters[mode]]),
    action: cardHooks("action", [...actions[mode], ...darkActions[mode]]),
    shadow: cardHooks("shadow", [...shadows[mode], ...darkShadows[mode]])
  })
}
export const soloCards = compile("solo")
export const teamCards = compile("team")
