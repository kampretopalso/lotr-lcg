import { O, B, M } from './ids.js'

function actions(paths, caves, oath) {
  return [
    [[M.guilt,...M.adapt], (api, {p=0,c}) => api[paths].use(p,c)],
    [[B.torch], (api, {p=0,c}) => api[caves].useTorch(p,c)],
    [[O.den], (api, {p=0,c}) => api[oath].den(c,p)]
  ]
}

export const solo = actions('soloPaths','soloCave','soloOath')
export const team = actions('teamPaths','teamCave','teamOath')
