import { requiredAt } from '../../engine/table'
import { controllerOf } from '../../engine/cards'
export const solo: Hooks<"solo", "reveal"> = [
  [[73], function* soloKingSpider({ exhaust }, { c }) {
    yield* exhaust(1, c.name);
  }],
  [[75], function* soloUngoliantsSpawn({ modify, questers }) {
    questers().forEach((k) => modify(k, "w", -1, 75));
  }],
  [[78], function* soloEyesoftheForest({ note, take }, { S }) {
    let events = S.hand.filter((k) => k.type === "Event");
    for (let k of events) S.bin.push(take(S.hand, k));
    if (events.length) note("Peristiwa dibuang · " + events.map((x) => x.name).join(", "));
  }],
  [[79], function* soloCaughtinaWeb({ attach, heroes, pick, previewChoice, printedGear }, { c, flags }) {
    yield* attach(yield* previewChoice(pick(c.name, "Pilih pahlawan yang harus membayar 2 bekal untuk pulih saat pemulihan.", heroes()), { panel: "equip", card: printedGear(79) }), c);
    flags.keep = true;
  }],
  [[80], function* soloDolGuldurOrcs({ damage, pick, questers }, { c }) {
    yield* damage(yield* pick(c.name, "Pilih peserta misi yang menerima 2 luka.", questers()), 2);
  }],
  [[83], function* soloDrivenbyShadow({ modify, objective }, { S, flags }) {
    let a = S.stage.filter((x) => !objective(x));
    if (!S.stage.length) flags.surge = true;
    else a.forEach((x) => modify(x, "r", 1, 83));
  }],
  [[84], function* soloTheNecromancersReach({ splash, tired }, { c }) {
    yield* splash(tired(), 1, c.name);
  }],
  [[89], function* soloBlackForestBats({ pick, questers }, { c }) {
    let k = yield* pick(c.name, "Keluarkan satu karakter dari misi. Ia tetap lelah.", questers());
    if (k) k.q = false;
  }],
  [[97], function* soloDespair(_, { S }) {
    S.progress = Math.max(0, S.progress - 4);
  }],
  [[101], function* soloMassingatNight({ reveal }) {
    yield* reveal();
  }],
  [[105], function* soloEvilStorm({ splash }, { S, c }) {
    if (S.threat >= 35) yield* splash([...S.team], 1, c.name);
  }],
  [[106], function* soloPursuedbyShadow({ C, questers, threat }, { S }) {
    threat(S.team.length - questers().length, requiredAt(C, 106).name);
  }],
  [[107], function* soloTreacherousFog({ fogEffect, pick, take }, { S, c }) {
    if (fogEffect() && S.threat >= 35 && S.hand.length) S.bin.push(take(S.hand, yield* pick(c.name, "Buang satu kartu tangan.", S.hand)));
  }],
  [[111], function* soloUndertheShadow(_, { S }) {
    S.bonus++;
  }],
  [[112], function* soloIronShackles({ attachmentForm, effects15, explain }, { S, c, i, flags }) {
    S.iron.push(attachmentForm(c));
    flags.keep = true;
    explain(c.name, "Saat dibuka", [effects15() ? "Buang Iron Shackles sebagai pengganti seluruh tarikan berikutnya." : "Seluruh tarikan berikutnya akan dibatalkan, walau mencakup beberapa kartu."], c.effect_summary, i);
  }],
  [[136], function* soloLingeringVenom({ ask, damage, heroes, hurt, opt, pickCards }, { S, c }) {
    let a = heroes().filter((h2) => h2.d === Math.max(...heroes().map((k) => k.d)));
    let canExhaust = hurt().length > 0 && hurt().every((k) => !k.t);
    let h = yield* ask(c.name, canExhaust ? "Pilih dampak racun." : "Tidak bisa melelahkan seluruh karakter terluka. Pilih pahlawan dengan luka terbanyak.", [...canExhaust ? [opt("Lelahkan semua yang terluka", null)] : [], ...pickCards(a, () => "+2 luka")]);
    if (h) yield* damage(h, 2);
    else S.team.filter((k) => k.d).forEach((k) => k.t = true);
  }]
];
export const team: Hooks<"team", "reveal"> = [
  [[73], function* teamKingSpider({ exhaust2 }, { t, ps }) {
    for (let p of ps) yield* exhaust2(p, 1, t);
  }],
  [[75], function* teamUngoliantsSpawn({ modify, questers, tell }, { i }) {
    questers().forEach((h) => modify(h, "w", -1, i));
    tell("Ungoliant’s Spawn menurunkan tekad setiap peserta misi sebesar 1.", 75);
  }],
  [[78], function* teamEyesoftheForest({ take, seat, toss }, { ps }) {
    for (let p of ps) {
      let s = seat(p);
      for (let x of s.hand.filter((x2) => x2.type === "Event")) toss(take(s.hand, x));
    }
  }],
  [[79], function* teamCaughtinaWeb({ attach2, ownH, pick, player, previewChoice, printedGear, seat }, { c, t, first, ps, flags }) {
    let p = yield* player(first, c, ps.filter((p2) => seat(p2).threat === Math.max(...ps.map((q) => seat(q).threat))));
    yield* attach2(yield* previewChoice(pick(p, t, "Pasang pada pahlawanmu. Ancamanmu tertinggi.", ownH(p)), { panel: "equip", card: printedGear(79) }), c);
    flags.keep = true;
  }],
  [[80], function* teamDolGuldurOrcs({ hurt2, pick, questers }, { t, first }) {
    yield* hurt2(yield* pick(first, t, "Pilih peserta misi yang menerima 2 luka.", questers()), 2);
  }],
  [[83], function* teamDrivenbyShadow({ modify, objective }, { S, i, flags }) {
    if (!S.stage.length) flags.surge = true;
    else for (let e of S.stage.filter((e2) => !objective(e2))) modify(e, "r", 1, i);
  }],
  [[84], function* teamTheNecromancersReach({ splash2, tired }, { t }) {
    yield* splash2(tired(), 1, t);
  }],
  [[89], function* teamBlackForestBats({ pick, questers }, { t, ps }) {
    for (let p of ps) {
      let h = yield* pick(p, t, "Keluarkan satu peserta dari misi.", questers());
      if (h) h.q = false;
    }
  }],
  [[97], function* teamDespair(_, { S }) {
    S.progress = Math.max(0, S.progress - 4);
  }],
  [[101], function* teamMassingatNight({ reveal2 }, { ps }) {
    for (let _ of ps) yield* reveal2();
  }],
  [[105], function* teamEvilStorm({ seat, splash2 }, { S, t }) {
    yield* splash2(S.team.filter((h) => seat(controllerOf(h)).threat >= 35), 1, t);
  }],
  [[106], function* teamPursuedbyShadow({ mine, threat2 }, { t, ps }) {
    for (let p of ps) threat2(p, mine(p).filter((h) => !h.q).length, t);
  }],
  [[107], function* teamTreacherousFog({ fogEffect, pick, take, seat, toss }, { t, ps }) {
    if (fogEffect()) for (let p of ps) {
      let s = seat(p);
      if (s.threat >= 35 && s.hand.length) toss(take(s.hand, yield* pick(p, t, "Buang satu kartu.", s.hand)));
    }
  }],
  [[111], function* teamUndertheShadow(_, { S, ps }) {
    S.bonus += ps.length;
  }],
  [[112], function* teamIronShackles({ attachmentForm, seat }, { c, first, flags }) {
    seat(first).iron.push(attachmentForm(c));
    flags.keep = true;
  }],
  [[136], function* teamLingeringVenom({ ask, hurt2, live, mine, options, ownH, skip }, { t, ps }) {
    for (let p of ps.filter(live)) {
      let a = ownH(p), hits = mine(p).filter((h2) => h2.d), can = hits.length && hits.every((h2) => !h2.t);
      let h = yield* ask(p, t, "Pilih dampak racun.", [...can ? [skip("Lelahkan semua yang terluka")] : [], ...options(a.filter((x) => x.d === Math.max(...a.map((v) => v.d))), () => "+2 luka")]);
      if (h) yield* hurt2(h, 2);
      else hits.forEach((h2) => h2.t = true);
    }
  }]
];
