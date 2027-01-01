import { changeResources } from '../../engine/cards'
export const solo: Hooks<"solo", "action"> = [
  [[6, 33], function* soloEowyn({ ask, fx, modify, note, opt, pick, take }, { S, c, h }) {
    let stat = c.i === 6 ? "w" : yield* ask(c.name, "Bonus hingga akhir fase.", [opt("+1 tekad", "w"), opt("+1 pertahanan", "f")]);
    let a = yield* pick(c.name, "Pilih kartu yang akan dibuang.", S.hand, true);
    if (!a) return;
    note("Kemampuan · " + c.name + " · Buang " + a.name);
    fx("ready", h);
    S.bin.push(take(S.hand, a));
    c.used = true;
    c.b.times = (c.b.times || 0) + 1;
    modify(h, stat!, 1, c.i);
  }],
  [[9, 29], function* soloDenethor({ ask, opt }, { S, c }) {
    let k;
    c.t = true;
    k = S.enc[0]!;
    if (yield* ask(c.name, "Kartu teratas · " + k.name + ". " + k.effect_summary, [opt("Biarkan di atas", false, k), ...c.i === 9 ? [opt("Pindahkan ke bawah", true)] : []])) S.enc.push(S.enc.shift()!);
  }],
  [[10], function* soloGlorfindel({ change, recover, hurt, pick, previewChoice }, { c }) {
    let k;
    k = yield* previewChoice(pick(c.name, "Sembuhkan 1 luka dengan 1 bekal.", hurt()), { panel: "fixed", card: c, host: c, cost: 1 });
    change(c, -1);
    c.used = true;
    yield* recover(k, 1);
  }],
  [[11, 31], function* soloBeravor({ draw }, { c }) {
    c.t = true;
    c.used = true;
    draw(c.i === 11 ? 2 : 1);
  }],
  [[13], function* soloFaramir({ modify }, { S, c }) {
    c.t = true;
    S.team.forEach((x) => modify(x, "w", 1, 13));
  }],
  [[19], function* soloStewardofGondor({ change }, { c, h }) {
    c.t = true;
    change(h, 2);
  }],
  [[27], function* soloDaughteroftheNimrodel({ chooseAmount, heroes, pick }, { c }) {
    let k;
    k = yield* pick(c.name, "Sembuhkan hingga 2 luka pahlawan.", heroes().filter((x) => x.d));
    c.t = true;
    yield* chooseAmount(k, 2);
  }],
  [[35], function* soloSelfPreservation({ recover }, { c, h }) {
    c.t = true;
    yield* recover(h, 2);
  }],
  [[45], function* soloBeorn({ modify }, { c }) {
    c.used = true;
    c.boost = true;
    modify(c, "x", 5, 45);
  }],
  [[71], function* soloUnexpectedCourage({ untap }, { c, h }) {
    c.t = true;
    untap(h);
  }],
  [[115, 116, 117], function* soloGandalfsMap({ attach, check, damage, heroes, note, pick, popCause, previewChoice, pull, pushCause, threat, yes }, { S, c }) {
    let k;
    k = yield* previewChoice(pick(c.name, "Klaim dengan menaikkan ancaman 2. Pilih pembawa.", heroes(), true), { panel: "equip", card: c, claim: true });
    if (!k) return;
    note("Klaim · " + c.name);
    threat(2, c.name);
    pull(S.stage, c);
    yield* attach(k, c);
    if (S.mendor && !S.mendorOffered) {
      S.mendorOffered = true;
      if (yield* yes("Bebaskan Mendor", "Objektif pertama diambil. Kembalikan Mendor dengan 1 luka? Kesempatan ini hanya muncul sekali.", "Bebaskan")) {
        pushCause(130, "Respons");
        S.team.push(S.mendor);
        yield* damage(S.mendor, 1);
        S.mendor = null;
        popCause();
      }
    }
    yield* check();
  }]
];
export const team: Hooks<"team", "action"> = [
  [[6, 33], function* teamEowyn({ ask, choose, label, modify, pick, take, tell, toss }, { c, p, i, h, s, t }) {
    let v = i === 6 ? "w" : yield* ask(p, t, "Pilih bonus sampai akhir fase.", [choose("+1 tekad", "w"), choose("+1 pertahanan", "f")]);
    let a = yield* pick(p, t, "Buang 1 kartu tangan.", s.hand, true);
    if (!a) return false;
    toss(take(s.hand, a));
    if (i === 6) {
      s.eowyn = true;
      tell(label(p) + " memberi Éowyn +1 tekad hingga akhir fase.", 6);
    } else c.b.times = (c.b.times || 0) + 1;
    modify(h, v!, 1, i);
  }],
  [[9, 29], function* teamDenethor({ ask, choose }, { S, c, p, i, t }) {
    let k;
    c.t = true;
    k = S.enc[0]!;
    if (yield* ask(p, t, "Kartu teratas · " + k.name + " · " + k.effect_summary, [choose("Biarkan di atas", false), ...i === 9 ? [choose("Pindahkan ke bawah", true)] : []])) S.enc.push(S.enc.shift()!);
  }],
  [[10], function* teamGlorfindel({ recover, pick, previewChoice }, { S, c, p, t }) {
    let k;
    k = yield* previewChoice(pick(p, t, "Sembuhkan 1 luka dengan 1 bekal.", S.team.filter((x) => x.d)), { panel: "fixed", card: c, host: c, cost: 1 });
    changeResources(c,-1);
    c.used = true;
    yield* recover(k, 1);
  }],
  [[11, 31], function* teamBeravor({ draw2, order, player, seat }, { c, p, i }) {
    let j;
    c.t = true;
    c.used = i === 11;
    j = yield* player(p, c, order().filter((x) => seat(x).deck.length));
    draw2(j, i === 11 ? 2 : 1);
  }],
  [[13], function* teamFaramir({ label, mine, modify, player, tell }, { c, p, i }) {
    let j;
    c.t = true;
    j = yield* player(p, c);
    mine(j).forEach((x) => modify(x, "w", 1, i));
    tell(label(j) + " · Semua karakter mendapat +1 tekad sampai akhir fase.", 13);
  }],
  [[19], function* teamStewardofGondor({ tell }, { c, h }) {
    c.t = true;
    changeResources(h,2);
    tell(h.name + " · Bekal " + (h.r - 2) + " → " + h.r, 19);
  }],
  [[27], function* teamDaughteroftheNimrodel({ ask, choose, recover, heroes, pick }, { c, p, t }) {
    let k;
    k = yield* pick(p, t, "Sembuhkan hingga 2 luka.", heroes().filter((x) => x.d));
    c.t = true;
    yield* recover(k, k.d >= 2 ? (yield* ask(p, t, "Pilih jumlah luka.", [choose("2 luka", 2), choose("1 luka", 1)])) ?? 1 : 1);
  }],
  [[35], function* teamSelfPreservation({ recover }, { c, h }) {
    c.t = true;
    yield* recover(h, 2);
  }],
  [[45], function* teamBeorn({ modify }, { c, i }) {
    c.used = true;
    c.boost = true;
    modify(c, "x", 5, i);
  }],
  [[57], function* teamWanderingTook({ engineCore, label, others, player, tell, threat2 }, { c, p, i, t }) {
    let j;
    j = yield* player(p, c, others(p));
    c.used = true;
    engineCore.changeControl(c, j);
    tell(label(j) + " mengambil kendali atas " + c.name + ".", i);
    threat2(p, -3, t);
    threat2(j, 3, t);
  }],
  [[71], function* teamUnexpectedCourage(_, { c, h }) {
    c.t = true;
    h.t = false;
  }],
  [[115, 116, 117], function* teamGandalfsMap({ advance, attach2, hurt2, live, ownH, pick, previewChoice, pull, threat2, yn }, { S, c, p, t }) {
    let k;
    k = yield* previewChoice(pick(p, t, "Naikkan ancaman 2 dan pilih pembawa.", ownH(p), true), { panel: "equip", card: c, claim: true });
    if (!k) return false;
    threat2(p, 2, t);
    if (!live(p)) return "eliminated";
    pull(S.stage, c);
    yield* attach2(k, c);
    if (S.mendor && !S.offered) {
      S.offered = true;
      if (yield* yn(S.first, "Bebaskan Mendor", "Objektif pertama diklaim. Bebaskan Mendor dengan 1 luka?")) {
        S.mendor.ctrl = S.first;
        S.team.push(S.mendor);
        let m = S.mendor;
        S.mendor = null;
        yield* hurt2(m, 1);
      }
    }
    yield* advance();
  }]
];
