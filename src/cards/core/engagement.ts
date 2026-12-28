import { M } from "../mirkwood/ids";
export function* do_engage({ applyEffect, damage, exhaust, fx, heroes, note, pick, pull, sharedGoblins, soloOath, soloPaths }: SoloAPI, S: GameState, e: Unit): Step {
  pull(S.stage, e);
  S.fight.push(e);
  e.eng = true;
  note(e.name + " menghadapimu.");
  fx("hurt", e, 0);
  if (e.i === 87) applyEffect(87, () => e.rush = (e.rush || 0) + 1, "Wajib", "Mendekat membuat serangannya naik 1 hingga akhir ronde.");
  if (e.i === 74) yield* damage(yield* pick(e.name, "Satu pahlawan harus menerima 5 luka.", heroes()), 5);
  if (e.i === 135) yield* exhaust(2, e.name);
  if (e.i === M.stalk) soloPaths.stalk();
  if (sharedGoblins()) yield* soloOath.engaged(e, 0);
}
export function* engage2({ cue, exhaust2, hurt2, label, live, ownH, pick, pull, sharedGoblins, teamOath, teamPaths, tell }: TeamAPI, S: GameState, e: Unit, p: Seat): Step {
  if (!live(p)) return;
  pull(S.stage, e);
  pull(S.fight, e);
  S.fight.push(e);
  e.ctrl = p;
  cue("engage", e);
  tell(e.name + " menghadapi " + label(p) + ".", e.i);
  if (e.i === 87) {
    e.rush = (e.rush || 0) + 1;
    tell("Forest Spider mendapat +1 serangan hingga akhir ronde.", 87);
  }
  if (e.i === 74) yield* hurt2(yield* pick(p, e.name, "Berikan 5 luka pada 1 pahlawan.", ownH(p)), 5);
  if (e.i === 135) yield* exhaust2(p, 2, e.name);
  if (e.i === M.stalk) teamPaths.stalk();
  if (sharedGoblins()) yield* teamOath.engaged(e, p);
}
