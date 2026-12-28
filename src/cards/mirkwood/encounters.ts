import { O, B, M } from "./ids";
export const solo: Hooks<"solo", "reveal"> = [
  [[M.shiny, M.guilt], function* soloShinyDistraction({ soloPaths }, { c, flags }) {
    flags.keep = yield* soloPaths.treachery(c);
  }],
  [[B.ruin, B.lost, B.eyes], function* soloCrumblingRuin({ soloCave }, { c, flags }) {
    flags.keep = yield* soloCave.treachery(c);
  }],
  [[O.speed, O.scavengers, O.upon, O.eyes, O.arrows], function* soloSurprisingSpeed({ soloOath }, { c, flags }) {
    flags.surge = yield* soloOath.whenRevealed(c);
  }]
];
export const team: Hooks<"team", "reveal"> = [
  [[M.shiny, M.guilt], function* teamShinyDistraction({ teamPaths }, { c, flags }) {
    flags.keep = yield* teamPaths.treachery(c);
  }],
  [[B.ruin, B.lost, B.eyes], function* teamCrumblingRuin({ teamCave }, { c, flags }) {
    flags.keep = yield* teamCave.treachery(c);
  }],
  [[O.speed, O.scavengers, O.upon, O.eyes, O.arrows], function* teamSurprisingSpeed({ teamOath }, { c, flags }) {
    flags.surge = yield* teamOath.whenRevealed(c);
  }]
];
