import { requiredAt } from '../../engine/table'
import { controllerOf } from '../../engine/cards'
// A true result ends the attack immediately when Valor defeats the target.
export function* soloValorAttack({ damage, recover, optional, ordered, popCause, pushCause, timing13, yes }: SoloAPI, S: GameState, list: Unit[], e: Unit): Step<boolean | void> {
  if (timing13()) {
    let killed = false;
    const replies = list.flatMap((h) => h.a.filter((a) => a.i === 133 && !a.t).map((a) => optional(133, "Sembuhkan 1 luka " + h.name + " dan beri 1 luka pada " + e.name + ".", function*() {
      a.t = true;
      yield* recover(h, 1);
      killed = yield* damage(e, 1);
    }, { label: "Valor · " + h.name, when: () => !killed && S.team.includes(h) })));
    yield* ordered("Penyerang dipilih", replies);
    if (killed) return true;
  } else for (let h of list) for (let a of h.a.filter((c) => c.i === 133 && !c.t)) {
    if (yield* yes("Valor", "Sembuhkan 1 luka " + h.name + " dan beri 1 luka pada " + e.name + ".")) {
      pushCause(133);
      a.t = true;
      yield* recover(h, 1);
      let killed = yield* damage(e, 1);
      popCause();
      if (killed) return true;
    }
  }
}
export function* teamValorAttack({ recover, hurt2, priority13, timing13, yn }: TeamAPI, S: GameState, list: Unit[], e: Unit): Step<boolean | void> {
  if (timing13()) {
    let killed = false;
    const queue = list.flatMap((h) => h.a.filter((a) => a.i === 133 && !a.t).map((a) => ({
      id: 133,
      p: controllerOf(h),
      label: "Valor · " + h.name,
      text: "Sembuhkan 1 luka pada " + h.name + " dan berikan 1 luka kepada " + e.name + "?",
      when: () => !killed && !a.t && S.team.includes(h),
      run: function*() {
        a.t = true;
        yield* recover(h, 1);
        killed = yield* hurt2(e, 1);
      }
    })));
    yield* priority13("Penyerang dipilih", queue);
    if (killed) return true;
  } else for (let h of list) for (let a of h.a.filter((x) => x.i === 133 && !x.t)) {
    if (yield* yn(controllerOf(h), "Valor", "Sembuhkan 1 luka pada " + h.name + " dan berikan 1 luka kepada " + e.name + "?")) {
      a.t = true;
      yield* recover(h, 1);
      if (yield* hurt2(e, 1)) return true;
    }
  }
}
export function* soloVictoryEffects({ by, optional, ordered, progress }: SoloAPI, attackers: Unit[], e: Unit): Step {
  let replies = [];
  for (let h of attackers) {
    if (h.i === 4) replies.push(optional(4, "Legolas ikut mengalahkan " + e.name + ". Tambah 2 kemajuan.", function*() {
      yield* progress(2);
    }));
    for (let a of h.a.filter(by(53))) replies.push(optional(53, h.name + " menumpas " + e.name + ". Tambah 1 kemajuan.", function*() {
      yield* progress(1);
    }, { label: a.name + " · " + h.name }));
  }
  yield* ordered("Kemajuan setelah serangan", replies);
}
// Pre-v1.3 cooperative saves resolve responses in attacker order.
export function* teamVictoryEffects({ by, progress2, yn }: TeamAPI, S: GameState, attackers: Unit[]): Step {
  for (let h of attackers.filter((h2) => S.team.includes(h2))) {
    if (h.i === 4 && (yield* yn(controllerOf(h), h.name, "Tambah 2 kemajuan setelah mengalahkan musuh?"))) yield* progress2(2);
    for (let a of h.a.filter(by(53))) if (yield* yn(controllerOf(h), a.name, "Tambah 1 kemajuan setelah mengalahkan musuh?")) yield* progress2(1);
  }
}
export function* soloShadowAftermath({ batchRules, caused, leave, pick }: SoloAPI, S: GameState, e: Unit): Step {
  if (e.i === 109 && (!batchRules() || S.fight.includes(e))) yield* caused(109, leave(yield* pick(e.name, "Buang satu karakter sesudah efek bayangan.", S.team), "discard"));
}
export function* teamShadowAftermath({ batchRules, foes, leave2, live, mine, pick }: TeamAPI, p: Seat, e: Unit): Step {
  if (e.i === 109 && live(p) && (!batchRules() || foes(p).includes(e))) yield* leave2(yield* pick(p, e.name, "Buang 1 karakter yang kamu kendalikan.", mine(p)), "discard");
}
export function* soloAttackStart({ C, applyEffect, deal, explain, supportShadow, threat }: SoloAPI, e: Unit, wolf: boolean): Step {
  if (e.i === 82 || wolf) {
    let extraCard = deal(e);
    if (extraCard) {
      explain(e.name, "Wajib", [wolf ? "Wolf Rider mendapat bayangannya sendiri." : "Musuh mendapat satu kartu bayangan tambahan."], wolf ? requiredAt(C, 92).shadow_summary : e.effect_summary, e.i);
      yield* supportShadow(e, extraCard);
    }
  }
  if (e.i === 95) applyEffect(95, () => threat(1, e.name));
}
export function* teamAttackStart({ deal2, threat2 }: TeamAPI, e: Unit, p: Seat): Step {
  if (e.i === 82) yield* deal2(e, p);
  if (e.i === 95) threat2(p, 1, e.name);
}
export function* soloDefenseEffects({ allows, by, damage, effects15, fx, note, optional, ordered, pay, payable, pull }: SoloAPI, S: GameState, defs: Unit[], e: Unit, valid: () => boolean): Step {
  const canRetaliate = !effects15() || allows(e, "damage", "player");
  let defenders = (canRetaliate ? defs : []).filter(by(43)).map(() => optional(43, "Beri 1 luka pada " + e.name + " sebelum bayangan.", function*() {
    yield* damage(e, 1);
  }, { when: valid }));
  if (defs.length && canRetaliate) for (const c of S.hand.filter(by(51))) defenders.push(optional(51, "Bayar 2 bekal Tactics untuk memberi 2 luka pada " + e.name + ".", function*() {
    yield* pay(c);
    pull(S.hand, c);
    S.bin.push(c);
    fx("play", c);
    note("Respons · " + c.name);
    yield* damage(e, 2);
  }, { when: () => valid() && S.hand.includes(c) && payable(c) }));
  yield* ordered("Respons pembela", defenders);
}
export function* teamDefenseEffects({ guardResponses13, hurt2, label, response2, tell, timing13, yn }: TeamAPI, defs: Unit[], e: Unit, valid: () => boolean, p: Seat): Step<boolean | void> {
  if (timing13() && defs.length) {
    for (const h of defs) tell(h.name + " membela " + label(p) + " dari " + e.name + ".");
    yield* guardResponses13(e, defs, valid);
    if (!valid()) return true;
  } else for (let h of defs) {
    tell(h.name + " membela " + label(p) + " dari " + e.name + ".");
    if (h.i === 43 && (yield* yn(controllerOf(h), h.name, "Berikan 1 luka pada penyerang?")) && (yield* hurt2(e, 1))) return true;
    while (valid() && (yield* response2(51, "Berikan 2 luka pada " + e.name + "?"))) if (yield* hurt2(e, 2)) return true;
  }
}
export function soloAttackEnd({ applyEffect, priorRules, pull }: SoloAPI, S: GameState, e: Unit, wasBlank: boolean) {
  if (e.i === 81) applyEffect(81, () => e.r++);
  if (e.i === 96 && (priorRules() ? wasBlank : e.sh.some((s) => !s.shadow_summary)) && S.fight.includes(e)) applyEffect(96, () => {
    pull(S.fight, e);
    e.eng = false;
    S.stage.push(e);
  });
  if (e.i === 100) applyEffect(100, () => S.progress = Math.max(0, S.progress - 1));
}
export function teamAttackEnd({ priorRules, pull }: TeamAPI, S: GameState, e: Unit, wasBlank: boolean) {
  if (e.i === 81) e.r++;
  if (e.i === 96 && (priorRules() ? wasBlank : e.sh.some((s) => !s.shadow_summary)) && S.fight.includes(e)) {
    pull(S.fight, e);
    e.ctrl = null;
    S.stage.push(e);
  }
  if (e.i === 100) S.progress = Math.max(0, S.progress - 1);
}
