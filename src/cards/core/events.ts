import { requiredAt } from '../../engine/table'
import { controllerOf, ownerOf } from '../../engine/cards'
export const solo: Hooks<"solo", "play"> = [
  [[21], function* soloEverVigilant({ untap }, { k }) {
    untap(k);
  }],
  [[22], function* soloCommonCause({ heroes, pick, untap }, { c, k }) {
    k.t = true;
    untap(yield* pick(c.name, "Siapkan satu pahlawan lain.", heroes().filter((x) => x !== k && x.t)));
  }],
  [[23], function* soloForGondor({ modify, trait }, { S }) {
    for (let h of S.team) {
      modify(h, "x", 1, 23);
      if (trait(h, "Gondor")) modify(h, "f", 1, 23);
    }
  }],
  [[24], function* soloSneakAttack({ enter }, { S, k }) {
    yield* enter(k, S.hand, "sneak");
  }],
  [[26], function* soloGrimResolve({ tired, untap }) {
    tired().forEach(untap);
  }],
  [[36], function* soloLoreofImladris({ heal }, { k }) {
    heal(k, 99);
  }],
  [[37], function* soloLoriensWealth({ draw }) {
    draw(3);
  }],
  [[38, 39], function* soloRadagastsCunning(_, { k }) {
    k.b.zero = true;
  }],
  [[40], function* soloGandalfsSearch({ fx, pick, take }, { S, c, n }) {
    let a = S.deck.splice(0, n);
    let z = yield* pick(c.name, "Pilih satu untuk tanganmu.", a);
    S.hand.push(take(a, z));
    fx("draw", z);
    let order = [];
    while (a.length > 1) order.push(take(a, yield* pick(c.name, "Susun kembali dari atas ke bawah.", a)));
    S.deck.unshift(...order, ...a);
  }],
  [[41], function* soloBeornsHospitality({ heal, heroes }) {
    heroes().forEach((x) => heal(x, 99));
  }],
  [[46], function* soloBladeMastery({ modify }, { k }) {
    modify(k, "x", 1, 46);
    modify(k, "f", 1, 46);
  }],
  [[47], function* soloRainofArrows({ C, splash }, { S, k }) {
    k.t = true;
    yield* splash([...S.fight], 1, requiredAt(C, 47).name);
  }],
  [[48], function* soloFeint({ stopAttack }, { k }) {
    stopAttack(k, true, 48);
  }],
  [[49], function* soloQuickStrike({ able, attack, pick, previewChoice }, { S, c, k }) {
    let h = yield* previewChoice(pick(c.name, "Serang dengan satu karakter.", S.team.filter((x) => able(x) && (S.fight.includes(k) || x.i === 8))), { kind: "quick", enemy: k });
    yield* attack(k, [h]);
  }],
  [[50], function* soloThicketofSpears({ priorRules, stopAttack }, { S }) {
    if (priorRules()) S.spears = true;
    else for (const x of S.fight) stopAttack(x, true, 50);
  }],
  [[52], function* soloStandTogether({ explain }, { S, c, i }) {
    S.together = true;
    explain(c.name, "Aksi", ["Beberapa karakter boleh membela bersama hingga akhir fase."], c.effect_summary, i);
  }],
  [[60], function* soloTheGaladhrimsGreeting({ ask, opt, threat }, { c }) {
    threat((yield* ask(c.name, "Pilih satu efek. Dalam mode solo, keduanya hanya memengaruhimu.", [opt("Turun 6 · satu pemain", -6), opt("Turun 2 · semua pemain", -2)])) ?? 0, c.name);
  }],
  [[63], function* soloWilloftheWest({ explain, shuffle }, { S, c, i }) {
    let count = S.bin.length;
    S.deck.push(...S.bin.splice(0));
    shuffle(S.deck);
    explain(c.name, "Aksi", [count + " kartu dikocok ke dek. Will of the West keluar dari permainan."], c.effect_summary, i);
    return "handled";
  }],
  [[65], function* soloStandandFight({ enter }, { S, k }) {
    yield* enter(k, S.bin);
  }],
  [[66], function* soloALightintheDark({ check, explain, priorRules, pull, removeField }, { S, c, k, i }) {
    if (priorRules() && k.i === 138) {
      yield* removeField(k);
      yield* check();
    } else {
      pull(S.fight, k);
      k.eng = false;
      S.stage.push(k);
      explain(c.name, "Aksi", [k.name + " kembali ke area ancaman." + (S.attacking === k ? " Serangan yang sudah dimulai tetap berlangsung." : "")], c.effect_summary, i);
    }
  }],
  [[67], function* soloDwarvenTomb({ take }, { S, k }) {
    S.hand.push(take(S.bin, k));
  }],
  [[68], function* soloFortuneorFate({ take }, { S, k }) {
    S.team.push(take(S.dead, k));
  }],
  [[132], function* soloMendorsSupport({ by }, { S }) {
    S.support = true;
    S.team.find(by(131))!.support = 2;
  }]
];
export const team: Hooks<"team", "play"> = [
  [[21], function* teamEverVigilant(_, { k }) {
    k.t = false;
  }],
  [[22], function* teamCommonCause({ heroes, pick }, { k, p, t }) {
    k.t = true;
    (yield* pick(p, t, "Siapkan pahlawan lain.", heroes().filter((x) => x.t && x !== k))).t = false;
  }],
  [[23], function* teamForGondor({ modify, tell, trait }, { S, i }) {
    tell("For Gondor! · Seluruh tim +1 serangan. Gondor juga +1 pertahanan.", 23);
    for (let x of S.team) {
      modify(x, "x", 1, i);
      if (trait(x, "Gondor")) modify(x, "f", 1, i);
    }
  }],
  [[24], function* teamSneakAttack({ enter2, take }, { k, p, s }) {
    yield* enter2(p, take(s.hand, k), "sneak");
  }],
  [[26], function* teamGrimResolve(_, { S }) {
    S.team.forEach((x) => x.t = false);
  }],
  [[36], function* teamLoreofImladris({ heal2 }, { k }) {
    heal2(k, k.d);
  }],
  [[37], function* teamLoriensWealth({ draw2 }, { j }) {
    draw2(j, 3);
  }],
  [[38, 39], function* teamRadagastsCunning(_, { k }) {
    k.b.zero = true;
  }],
  [[40], function* teamGandalfsSearch({ label, pick, take, seat }, { p, j, n, t }) {
    let r = seat(j), top = r.deck.splice(0, n), x = yield* pick(p, t, "Masukkan satu kartu ke tangan " + label(j) + ".", top);
    r.hand.push(take(top, x));
    let seq = [];
    while (top.length > 1) seq.push(take(top, yield* pick(p, t, "Pilih urutan dari paling atas.", top)));
    r.deck.unshift(...seq, ...top);
  }],
  [[41], function* teamBeornsHospitality({ heal2, ownH }, { j }) {
    ownH(j).forEach((x) => heal2(x, x.d));
  }],
  [[46], function* teamBladeMastery({ modify, tell }, { k, i }) {
    tell(k.name + " mendapat +1 serangan dan +1 pertahanan hingga akhir fase.", 46);
    modify(k, "x", 1, i);
    modify(k, "f", 1, i);
  }],
  [[47], function* teamRainofArrows({ C, foes, splash2 }, { k, j }) {
    k.t = true;
    yield* splash2(foes(j), 1, requiredAt(C, 47).name);
  }],
  [[48], function* teamFeint({ stopAttack }, { k }) {
    stopAttack(k, controllerOf(k), 48);
  }],
  [[49], function* teamQuickStrike({ attack2 }, { k, h }) {
    yield* attack2(k, [h]);
  }],
  [[50], function* teamThicketofSpears({ foes, stopAttack }, { j }) {
    for (let x of foes(j)) stopAttack(x, j, 50);
  }],
  [[52], function* teamStandTogether({ seat }, { j }) {
    seat(j).together = true;
  }],
  [[60], function* teamTheGaladhrimsGreeting({ ask, choose, label, order, threat2 }, { p, t }) {
    let q = yield* ask<Seat | -1>(p, t, "Pilih penurunan ancaman.", [...order().map((j) => choose(label(j) + " −6", j)), choose("Semua pemain −2", -1)]);
    if (q === -1) for (let j of order()) threat2(j, -2, t);
    else if (q != null) threat2(q, -6, t);
  }],
  [[63], function* teamWilloftheWest({ seat, shuffle }, { j }) {
    let r = seat(j);
    r.deck.push(...r.bin.splice(0));
    shuffle(r.deck);
    return "handled";
  }],
  [[65], function* teamStandandFight({ enter2, take, seat }, { k, p }) {
    yield* enter2(p, take(seat(ownerOf(k)).bin, k), "return");
  }],
  [[66], function* teamALightintheDark({ priorRules, pull, tell }, { S, k }) {
    pull(S.fight, k);
    k.ctrl = null;
    S.stage.push(k);
    if (!priorRules()) tell(k.name + " kembali ke area ancaman. Serangan yang sudah dimulai tetap diselesaikan.", 66);
  }],
  [[67], function* teamDwarvenTomb({ take }, { k, s }) {
    s.hand.push(take(s.bin, k));
  }],
  [[68], function* teamFortuneorFate({ take, seat }, { S, k }) {
    S.team.push(take(seat(ownerOf(k)).dead, k));
  }],
  [[132], function* teamMendorsSupport({ by }, { S }) {
    S.support = true;
    S.team.find(by(131))!.support = 2;
  }]
];
