import { O, B, M } from './ids'
export const solo: Hooks<"solo", "action"> = [
  [[M.guilt, ...M.adapt], (api, { c }) => api.soloPaths.use(0, c)],
  [[B.torch], (api, { c }) => api.soloCave.useTorch(0, c)],
  [[O.den], (api, { c }) => api.soloOath.den(c, 0)]
]
export const team: Hooks<"team", "action"> = [
  [[M.guilt, ...M.adapt], (api, { p, c }) => api.teamPaths.use(p, c)],
  [[B.torch], (api, { p, c }) => api.teamCave.useTorch(p, c)],
  [[O.den], (api, { p, c }) => api.teamOath.den(c, p)]
]
