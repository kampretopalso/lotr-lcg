import { M } from "./ids.js";
export const solo = [
  [[M.waste, M.ranger], function* soloNoTimetoWaste({ soloPaths }, { c }) {
    yield* soloPaths.event(0, c);
    return "handled";
  }]
];
export const team = [
  [[M.waste, M.ranger], function* teamNoTimetoWaste({ teamPaths }, { c, p }) {
    yield* teamPaths.event(p, c);
    return "handled";
  }]
];
