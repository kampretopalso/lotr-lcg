import { requiredAt } from '../../engine/table'
import { changeResources, controllerOf } from '../../engine/cards'
export function* responsesSolo14({ C, by, canEnter, change, draw, enter, fx, has, heroes, optional, ordered, pay, payable, pull, roundEvent12, trait }: SoloAPI, S: GameState, losses: Loss[], gloin: Unit | undefined, n: number): Step {
  const replies = [];
  if (gloin) replies.push(optional(2, "Tambahkan " + n + " bekal setelah menerima luka.", function*() {
    change(gloin, n);
    roundEvent12("response", gloin, n);
  }));
  for (const { c } of losses) for (const h of heroes()) if (has(h, 56)) {
    replies.push(optional(56, c.name + " gugur. Tambah 1 bekal pada " + h.name + ".", function*() {
      change(h, 1);
    }, { label: requiredAt(C, 56).name + " · " + c.name }));
  }
  if (losses.some((x) => x.hero && trait(x.c, "Dwarf"))) {
    const k = S.hand.find(by(18));
    if (k && canEnter(k)) replies.push(optional(18, "Turunkan Brok tanpa biaya.", function*() {
      yield* enter(k, S.hand);
    }));
  }
  if (losses.some((x) => !x.hero)) for (const a of S.hand.filter(by(25))) {
    replies.push(optional(25, "Bayar 1 bekal untuk menarik 2 kartu.", function*() {
      yield* pay(a);
      pull(S.hand, a);
      S.bin.push(a);
      fx("play", a);
      draw(2);
    }, { when: () => S.hand.includes(a) && S.loc?.i !== 86 && S.deck.length > 0 && payable(a) }));
  }
  yield* ordered("Respons setelah luka serentak", replies);
}
export function* responsesTeam14({ C, by, canPay, draw2, enter2, has, heroes, label, live, order, pay2, priority13, take, roundEvent12, seat, tell, toss, trait, unique }: TeamAPI, S: GameState, losses: Loss[], gloin: Unit | undefined, n: number): Step {
  const queue = [];
  if (gloin) queue.push({
    id: 2, p: controllerOf(gloin), text: "Tambahkan " + n + " bekal setelah menerima luka?", run: function*() {
      changeResources(gloin,n);
      roundEvent12("response", gloin, n);
      tell("Glóin mendapat " + n + " bekal.", 2);
    }
  });
  for (const { c } of losses) for (const h of heroes()) if (has(h, 56)) {
    queue.push({
      id: 56, p: controllerOf(h), label: requiredAt(C, 56).name + " · " + c.name, text: "Tambahkan 1 bekal kepada " + h.name + "?", run: function*() {
        changeResources(h,1);
      }
    });
  }
  const controllers = [...new Set(losses.filter((x) => !x.hero && live(x.p)).map((x) => x.p))];
  for (const p of order()) {
    const s = seat(p);
    if (losses.some((x) => x.p === p && x.hero && trait(x.c, "Dwarf"))) {
      const b = s.hand.find(by(18));
      if (b && unique(b)) queue.push({
        id: 18, p, text: "Masukkan Brok tanpa membayar?", run: function*() {
          yield* enter2(p, take(s.hand, b));
        }
      });
    }
    for (const a of s.hand.filter(by(25))) for (const j of controllers) queue.push({
      id: 25,
      p,
      label: a.name + " · " + label(j),
      text: "Bayar 1 bekal agar " + label(j) + " menarik 2 kartu?",
      preview: { panel: "response", card: a },
      when: () => live(j) && seat(j).deck.length > 0 && S.loc?.i !== 86 && s.hand.includes(a) && canPay(p, a),
      run: function*() {
        yield* pay2(p, a);
        toss(take(s.hand, a));
        draw2(j, 2);
      }
    });
  }
  yield* priority13("Respons setelah luka serentak", queue);
}
export function* soloValor14({ attach, has, heroes, pick, previewChoice, printedGear, takeValor, valorAvailable }: SoloAPI, S: GameState, c: Unit): Step {
  if (c.i === 93 && S.sc === 1 && S.campaign && valorAvailable()) {
    let h = yield* previewChoice(pick("Valor", "Hill Troll dikalahkan. Pilih pahlawan yang menerima Valor.", heroes().filter((x) => !has(x, 133)), true), { panel: "equip", card: printedGear(133) });
    if (h) yield* attach(h, takeValor());
  }
}
export function* teamValor14({ attach2, has, order, ownH, pick, previewChoice, printedGear, takeValor, valorAvailable }: TeamAPI, S: GameState, c: Unit): Step {
  if (c.i === 93 && S.campaign && S.sc === 1) for (let j of order()) {
    if (!valorAvailable()) break;
    let h = yield* previewChoice(pick(j, "Valor", "Pilih pahlawan yang menerima Valor.", ownH(j).filter((x) => !has(x, 133)), true), { panel: "equip", card: printedGear(133) });
    if (h) yield* attach2(h, takeValor());
  }
}
export function* questResponses13({ starters, pick, previewChoice, priority13, progress2, questers, tell }: TeamAPI, S: GameState, groups: Unit[]): Step {
  const queue = [];
  for (const h of groups) {
    if(h.i===201) queue.push(starters.durin.elder(h));
    const p = controllerOf(h), id = h.i;
    if (id === 1) queue.push({
      id, p, target: true, text: "Beri 1 bekal kepada pahlawan peserta misi.", run: function*() {
        const k = yield* previewChoice(pick(p, h.name, "Berikan 1 bekal kepada satu pahlawan peserta.", questers().filter((x) => x.type === "Hero"), true), { panel: "gift", card: h });
        if (!k) return false;
        changeResources(k,1);
        tell(k.name + " menerima 1 bekal dari Théodred.", 1);
      }
    });
    if (id === 0) queue.push({
      id,
      p,
      text: "Bayar 1 bekal agar Aragorn siap kembali?",
      when: () => h.t && h.r > 0 && S.team.includes(h),
      preview: { panel: "fixed", card: h, host: h, cost: 1 },
      run: function*() {
        h.t = false;
        changeResources(h,-1);
        tell("Aragorn siap dan tetap ikut misi.", 0);
      }
    });
    if (id === 58) queue.push({
      id, p, text: "Tambah 1 kemajuan di lokasi aktif?", when: () => !!S.loc, run: function*() {
        yield* progress2(1, S.loc);
      }
    });
    if (id === 59) queue.push({
      id,
      p,
      text: "Tambah 1 kemajuan pada setiap lokasi di area?",
      when: () => S.stage.some((l) => l.type === "Location"),
      run: function*() {
        for (const l of S.stage.filter((x) => x.type === "Location")) yield* progress2(1, l);
      }
    });
  }
  yield* priority13("Respons peserta misi", queue);
}
export function* attackResponses13({ by, priority13, progress2 }: TeamAPI, S: GameState, e: Unit, attackers: Unit[]): Step {
  const queue = [];
  for (const h of attackers.filter((h2) => S.team.includes(h2))) {
    const p = controllerOf(h);
    if (h.i === 4) queue.push({
      id: 4, p, text: "Tambah 2 kemajuan setelah mengalahkan " + e.name + "?", run: function*() {
        yield* progress2(2);
      }
    });
    for (const a of h.a.filter(by(53))) queue.push({
      id: 53, p, label: a.name + " · " + h.name, text: "Tambah 1 kemajuan setelah mengalahkan " + e.name + "?", run: function*() {
        yield* progress2(1);
      }
    });
  }
  yield* priority13("Kemajuan setelah serangan", queue);
}
export function* guardResponses13({ allows, by, canPay, effects15, hurt2, order, pay2, priority13, take, seat, toss }: TeamAPI, _S: GameState, e: Unit, defs: Unit[], valid: () => boolean): Step {
  if (effects15() && !allows(e, "damage", "player")) return;
  const queue: TeamTask[] = defs.filter(by(43)).map((h) => ({
    id: 43, p: controllerOf(h), text: "Berikan 1 luka pada " + e.name + "?", when: valid, run: function*() {
      yield* hurt2(e, 1);
    }
  }));
  for (const p of order()) for (const c of seat(p).hand.filter(by(51))) queue.push({
    id: 51,
    p,
    text: "Bayar 2 bekal untuk memberi 2 luka pada " + e.name + "?",
    preview: { panel: "response", card: c },
    when: () => valid() && seat(p).hand.includes(c) && canPay(p, c),
    run: function*() {
      yield* pay2(p, c);
      toss(take(seat(p).hand, c));
      yield* hurt2(e, 2);
    }
  });
  yield* priority13("Respons pembela", queue);
}
