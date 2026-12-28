import { M } from "./ids";
export const solo: Hooks<"solo", "play"> = [
  [[M.waste, M.ranger], function* soloNoTimetoWaste({ soloPaths }, { c }) {
    yield* soloPaths.event(0, c);
    return "handled";
  }]
];
export const team: Hooks<"team", "play"> = [
  [[M.waste, M.ranger], function* teamNoTimetoWaste({ teamPaths }, { c, p }) {
    yield* teamPaths.event(p, c);
    return "handled";
  }]
];
