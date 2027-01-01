import { requiredAt } from '../../engine/table'
import { changeResources, controllerOf } from '../../engine/cards'

// Detachments, elimination, and response windows stay with the calling rules.
// Restore control only after identifying the player who suffered the loss.
export type Departure = 'dead' | 'discard' | 'return' | 'hand' | 'shuffle'
export function moveDepartingCharacter({clean,pull,shuffle}:MirkwoodAPI, state:GameState, c:Unit, how:Departure) {
  const controller = state.players ? requiredAt(state.players,controllerOf(c)) : state
  pull(state.team,c)
  clean(c)
  if (state.players) {
    if (c.owner == null) delete c.ctrl
    else c.ctrl = c.owner
  }
  if (c.type === 'Hero') { controller.dead.push(c); return }
  if (c.i === 131) return // Mendor is set aside.
  if (state.players && c.owner == null) { state.ed.push(c); return }
  const owner = state.players ? requiredAt(state.players,c.owner!) : state
  if (how === 'hand' || how === 'return') owner.hand.push(c)
  else if (how === 'shuffle') { owner.deck.push(c); shuffle(owner.deck) }
  else owner.bin.push(c)
}

export function* soloLeaveEffects({ applyEffect, attach, by, canEnter, card, change, draw, enter, fx, has, heroes, optional, ordered, pay, payable, pick, previewChoice, printedGear, pull, response, timing13, trait, yes }: SoloAPI, S: GameState, c: Unit, troll: boolean, dead: boolean, hero: boolean): Step {
  if (troll && S.sc === 1 && S.campaign && !S.scar) {
    S.scar = true;
    yield* attach(yield* previewChoice(pick("Scarred", "Hill Troll menghancurkan karakter. Pilih pahlawan penanggung beban.", heroes()), { panel: "equip", card: printedGear(137) }), card(137));
  }
  if (timing13()) {
    const replies = [];
    if (dead) for (const h of heroes()) for (const a of h.a.filter(by(56))) replies.push(optional(56, "Tambahkan 1 bekal untuk " + h.name + "?", function*() {
      change(h, 1);
    }, { label: a.name + " · " + h.name }));
    if (hero && trait(c, "Dwarf")) {
      const k = S.hand.find(by(18));
      if (k && canEnter(k)) replies.push(optional(18, "Turunkan Brok tanpa biaya.", function*() {
        yield* enter(k, S.hand);
      }));
    }
    if (!hero && !replies.length) {
      while (S.loc?.i !== 86 && S.deck.length > 0 && (yield* response(25, c.name + " pergi. Tarik dua kartu."))) applyEffect(25, () => draw(2));
      return;
    }
    if (!hero) for (const a of S.hand.filter(by(25))) replies.push(optional(25, "Bayar 1 bekal untuk menarik 2 kartu.", function*() {
      yield* pay(a);
      pull(S.hand, a);
      S.bin.push(a);
      fx("play", a);
      draw(2);
    }, { when: () => S.hand.includes(a) && S.loc?.i !== 86 && S.deck.length > 0 && payable(a) }));
    return yield* ordered("Karakter meninggalkan permainan", replies);
  }
  if (dead) {
    for (let h of heroes()) if (has(h, 56) && (yield* yes("Horn of Gondor", c.name + " gugur. Tambahkan 1 bekal untuk " + h.name + "?"))) applyEffect(56, () => change(h, 1));
  }
  if (hero && trait(c, "Dwarf")) {
    let k = S.hand.find(by(18));
    if (k && canEnter(k) && (yield* yes(k.name, "Pahlawan Dwarf gugur. Turunkan Brok tanpa biaya."))) yield* enter(k, S.hand);
  }
  while (!hero && S.loc?.i !== 86 && S.deck.length > 0 && (yield* response(25, c.name + " pergi. Tarik dua kartu."))) applyEffect(25, () => draw(2));
}
export function* teamLeaveEffects({ attach2, by, canPay, card, draw2, enter2, heroes, label, live, order, ownH, pay2, pick, previewChoice, printedGear, priority13, take, response2, seat, tell, threat2, timing13, toss, trait, unique, yn }: TeamAPI, S: GameState, c: Unit, troll: boolean, dead: boolean, hero: boolean, scar: number, p: Seat, s: Participant): Step {
  if (dead && scar) threat2(p, scar, "Scarred");
  if (dead && troll && S.sc === 1 && S.campaign && !S.scar) {
    S.scar = true;
    for (let j of order()) yield* attach2(yield* previewChoice(pick(j, "Scarred", "Hill Troll menghancurkan karakter. Pilih pemakai.", ownH(j)), { panel: "equip", card: printedGear(137) }), card(137));
  }
  if (timing13()) {
    const queue = [];
    if (dead) for (const h of heroes()) for (const a of h.a.filter(by(56))) queue.push({
      id: 56,
      p: controllerOf(h),
      label: a.name + " · " + h.name,
      text: "Tambahkan 1 bekal kepada " + h.name + "?",
      run: function*() {
        changeResources(h,1);
        tell(h.name + " mendapat 1 bekal.", 56);
      }
    });
    if (hero && trait(c, "Dwarf") && live(p)) {
      const b = s.hand.find(by(18));
      if (b && unique(b)) queue.push({
        id: 18, p, text: "Masukkan Brok tanpa membayar?", run: function*() {
          yield* enter2(p, take(s.hand, b));
        }
      });
    }
    if (!hero && live(p) && S.loc?.i !== 86) for (const j of order()) for (const a of seat(j).hand.filter(by(25))) queue.push({
      id: 25,
      p: j,
      text: "Bayar 1 bekal agar " + label(p) + " menarik 2 kartu?",
      preview: { panel: "response", card: a },
      when: () => s.deck.length > 0 && seat(j).hand.includes(a) && canPay(j, a),
      run: function*() {
        yield* pay2(j, a);
        toss(take(seat(j).hand, a));
        draw2(p, 2);
      }
    });
    return yield* priority13("Karakter meninggalkan permainan", queue);
  }
  if (dead) {
    for (let h of heroes()) for (let a of h.a.filter(by(56))) if (yield* yn(controllerOf(h), a.name, "Tambahkan 1 bekal kepada " + h.name + "?")) {
      changeResources(h,1);
      tell(h.name + " mendapat 1 bekal.", 56);
    }
  }
  if (hero && trait(c, "Dwarf") && live(p)) {
    let b = s.hand.find(by(18));
    if (b && unique(b) && (yield* yn(p, b.name, "Masukkan Brok tanpa membayar?"))) yield* enter2(p, take(s.hand, b));
  }
  if (!hero && live(p) && S.loc?.i !== 86) while (s.deck.length > 0 && (yield* response2(25, label(p) + " menarik 2 kartu."))) draw2(p, 2);
}
export function* soloExploredEffects({ applyEffect, fx, pick, pull, shuffle, types, yes }: SoloAPI, S: GameState, c: Unit): Step {
  if (c.i === 77 && S.deck.length > 0 && (yield* yes(c.name, "Lihat lima kartu teratas, ambil satu, lalu kocok dek?"))) {
    let a = yield* pick(c.name, "Ambil satu kartu dari lima teratas. Dek akan dikocok.", S.deck.slice(0, 5), false, (k) => types[k.type] + " · " + k.cost + " bekal");
    if (a) applyEffect(77, () => {
      pull(S.deck, a);
      S.hand.push(a);
      fx("draw", a);
    });
    shuffle(S.deck);
  }
}
export function* teamExploredEffects({ order, pick, take, seat, shuffle, yn }: TeamAPI, c: Unit): Step {
  if (c.i === 77) for (let j of order()) {
    let s = seat(j);
    if (s.deck.length > 0 && (yield* yn(j, c.name, "Cari satu dari lima kartu teratas?"))) {
      let k = yield* pick(j, c.name, "Ambil 1 kartu. Dek akan dikocok.", s.deck.slice(0, 5));
      s.hand.push(take(s.deck, k));
      shuffle(s.deck);
    }
  }
}
export function* soloSurviveDamage({ applyEffect, change, note, roundEvent12, yes }: SoloAPI, c: Unit, n: number): Step {
  if (c.i === 2 && (yield* yes(c.name, "Glóin selamat dari " + n + " luka. Ambil " + n + " bekal dari responsnya?", "Ambil bekal"))) {
    applyEffect(2, () => change(c, n));
    roundEvent12("response", c, n);
    note("Glóin mendapat " + n + " bekal dari luka.");
  }
}
export function* teamSurviveDamage({ roundEvent12, tell, yn }: TeamAPI, c: Unit, n: number): Step {
  if (c.i === 2 && (yield* yn(controllerOf(c), "Glóin", "Tambahkan " + n + " bekal karena luka yang diterima?"))) {
    changeResources(c,n);
    roundEvent12("response", c, n);
    tell("Glóin mendapat " + n + " bekal.", 2);
  }
}
export function* soloRoundDeparture({ C, applyEffect, caused, damage, has, leave, threat, timing13 }: SoloAPI, h: Unit): Step {
  if (h.i === 72) yield* caused(72, leave(h, "discard"), "Akhir ronde", "Gandalf meninggalkan permainan pada akhir ronde.");
  if (timing13()) return;
  if (has(h, 116)) applyEffect(116, () => threat(2, requiredAt(C, 116).name));
  if (has(h, 117)) yield* caused(117, damage(h, 1));
}
export function* teamRoundDeparture({ has, hurt2, leave2, threat2, timing13 }: TeamAPI, h: Unit): Step {
  if (h.i === 72) yield* leave2(h, "discard");
  if (timing13()) return;
  if (has(h, 116)) threat2(controllerOf(h), 2, "Dungeon Torch");
  if (has(h, 117)) yield* hurt2(h, 1);
}
