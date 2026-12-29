export function standAllies(bin:Unit[],unique:(k:Unit)=>boolean) {
  return bin.filter(k=>k.type==='Ally' && k.sphere!=='Neutral' && unique(k))
}

// A shared order matters because older journals store indices, including skip.
export function targets(api: SoloAPI | TeamAPI, S: GameState, c: Unit, p: Seat | null = null) {
  const team = 'seat' in api
  if (team && p === null) throw Error('Pemain belum ditentukan')
  const player = team ? api.seat(p!) : S
  switch (c.i) {
    case 32: return S.fight.filter(x => api.allows(x, 'attach', 'player'))
    case 35: case 46: return S.team
    case 70: return api.locations()
    case 21: return api.allies().filter(k => k.t)
    case 22: return (team ? api.ownH(p!) : api.heroes()).filter(h => !h.t && api.heroes().some(x => x.t))
    case 24: return team ? player.hand.filter(x => x.type === 'Ally' && api.unique(x)) : api.handAllies()
    case 36: return S.team.filter(h => h.d > 0)
    case 38: case 39:
      return S.stage.filter(x => x.type === (c.i === 38 ? 'Enemy' : 'Location') && !x.b.zero)
    case 47: return (team ? api.free(p!) : api.ready()).filter(api.ranged)
    case 48: return team ? S.fight.filter(e => !e.done && !api.attackBlock(e)) : api.blockable()
    case 49: return team ? api.legalTargets(p!) : api.strikeTargets()
    case 65: {
      const bin = team ? api.allBins() : S.bin
      const unique = team ? api.unique : api.canEnter
      const resources = team ? api.funds(p!, c) : api.money(c)
      return standAllies(bin,unique).filter(k=>Number(k.cost)<=resources)
    }
    case 66: return S.fight
    case 67: return player.bin.filter(k => k.sphere === 'Spirit')
    case 68: return team ? api.order().flatMap(q => api.seat(q).dead) : S.dead
    default: return c.type === 'Attachment' ? api.heroes() : null
  }
}
function canAct(api: SoloAPI | TeamAPI, S: GameState, h: Unit, p: Seat | null, player: Participant) {
  switch (h.i) {
    case 9: case 29: return !h.t && S.enc.length
    case 10: return !h.used && h.r && S.team.some(x => x.d)
    case 11: case 31:
      if (h.t || (h.i === 11 || p !== null) && h.used || S.loc?.i === 86) return false
      return !('seat' in api) ? player.deck.length : api.order().some(j => api.seat(j).deck.length)
    case 13: return !h.t
    case 27: return !h.t && api.heroes().some(x => x.d)
    case 45: return !h.used
    case 57: return 'seat' in api && p !== null && !h.used && api.others(p).length && player.threat >= 3
    default: return false
  }
}
export function abilities(api: SoloAPI | TeamAPI, S: GameState, p: Seat | null = null) {
  const team = 'seat' in api
  if (team && p === null) throw Error('Pemain belum ditentukan')
  const player = team ? api.seat(p!) : S
  const list = []
  for (const h of S.team) {
    // Each player may discard once per round for Éowyn, regardless of control.
    if (h.i === 6 && !(team ? player.eowyn : h.used) && player.hand.length) list.push(h)
    if (team && h.ctrl !== p) continue
    if (canAct(api, S, h, p, player)) list.push(h)
    for (const a of h.a) {
      if (a.t) continue
      if (a.i === 19 || a.i === 35 && h.d || a.i === 71 && h.t ||
        a.i === 33 && player.hand.length && (a.b.times || 0) < 3) list.push(a)
    }
  }
  const campaign = team ? api.teamPaths : api.soloPaths
  return list.concat(S.paths ? campaign.actions(p ?? 0) : [], api.caveTorchActions(p ?? 0),
    api.oathDens(), S.stage.filter(c => api.objective(c) && !c.guard))
}
