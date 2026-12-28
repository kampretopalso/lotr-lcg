import { O, B, M } from "./ids";
export const solo: Hooks<"solo", "shadow"> = [
  [[M.stalk], function* soloStalkingGoblin({ soloPaths }, { s, e }) {
    soloPaths.shadow(e, s);
  }],
  [[O.spiders, O.great, O.speed, O.troop, O.runners, O.upon, O.eyes, O.arrows], function* soloSpidersofMirkwood({ soloOath }, { S, s, un }) {
    yield* soloOath.shadow(s, 0, un, S);
  }],
  [[B.warg, B.tunnels, B.passage, B.mine, B.lost], function* soloCavernWarg({ soloCave }, { S, s, e, defs }) {
    yield* soloCave.shadow(0, s, e, defs, S);
  }]
];
export const team: Hooks<"team", "shadow"> = [
  [[O.spiders, O.great, O.speed, O.troop, O.runners, O.upon, O.eyes, O.arrows], function* teamSpidersofMirkwood({ teamOath }, { s, p, u, ctx }) {
    yield* teamOath.shadow(s, p, u, ctx);
  }],
  [[M.stalk], function* teamStalkingGoblin({ teamPaths }, { s, e }) {
    teamPaths.shadow(e, s);
  }],
  [[B.warg, B.tunnels, B.passage, B.mine, B.lost], function* teamCavernWarg({ teamCave }, { s, e, p, defs, ctx }) {
    yield* teamCave.shadow(p, s, e, defs, ctx);
  }]
];
