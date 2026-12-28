export function* do_setup({ ask, attach, by, card, deckTitle, draw, enemies, fateHint, heroes, note, opt, pick, previewChoice, printedGear, take, rand, reveal, scenarios, shuffle, soloCave, soloPaths }: SoloAPI, S: GameState): Step {
  let camp = S.cfg.camp;
  if (S.paths) yield* soloPaths.setup();
  if (yield* ask("Tangan awal", "Simpan enam kartu ini atau tukar semuanya satu kali sebelum memulai.", [opt("Mulai bermain", false), opt("Tukar semua kartu", true)], "start")) {
    S.deck.push(...S.hand.splice(0));
    shuffle(S.deck);
    draw(6);
    yield* ask("Tangan baru", "Enam kartu pengganti sudah siap. Setiap pahlawan akan mendapat 1 bekal dan kamu menarik 1 kartu.", [opt("Mulai bermain", false)], "start");
  }
  if (camp && !camp.mini && S.sc < 3) {
    if (S.sc < 2) S.team.push(card(131));
    else {
      for (let [i, h] of camp.items || []) {
        let x = heroes().find(by(h));
        if (x) x.a.push(card(i));
      }
      yield* attach(yield* previewChoice(pick("Appointed by Fate", "Pilih penerima tambahan 1 bekal per ronde." + fateHint(camp), heroes()), { panel: "equip", card: printedGear(134) }), card(134));
      S.team.push(card(131));
    }
  }
  if (S.sc === 1) {
    yield* reveal();
    if (!enemies().some(by(93))) {
      let c = S.enc.find(by(93));
      if (c) {
        S.stage.push(take(S.enc, c));
        shuffle(S.enc);
      }
    }
  }
  if (S.sc === 2) {
    for (let i of [115, 116, 117]) {
      let o = card(i);
      S.stage.push(o);
      yield* reveal(o);
    }
    let a = heroes();
    S.prison = take(S.team, a.find(by(camp?.prison ?? -1)) || a[Math.floor(rand() * a.length)]);
    note(S.prison.name + " ditawan.");
    if (camp) {
      let m = S.team.find(by(131));
      if (m) {
        S.mendor = take(S.team, m);
        note("Mendor juga ditawan. Ambil objektif pertama untuk membebaskannya.");
      }
      note("Kartu yang melekat pada " + S.prison.name + " tidak aktif selama ia ditawan.");
    }
  }
  if (S.paths) soloPaths.afterHands();
  if (S.sc === 4) yield* soloCave.setup();
  S.setting = false;
  note(scenarios[S.sc] + " · " + deckTitle(S.cfg));
}
export function* opening({ ask, attach2, by, card, choose, enemies, fateHint, heroes, live, order, pick, piece, previewChoice, printedGear, take, rand, reveal2, seat, shuffle, skip, teamCave, teamPaths, tell, win }: TeamAPI, S: GameState, config: Config): Step {
  if (S.paths) yield* teamPaths.setup();
  for (let p of order()) {
    let s = seat(p);
    if (yield* ask(p, "Tangan awal", "Periksa enam kartu. Kamu boleh menukar semuanya sekali.", [skip("Simpan tangan"), choose("Tukar semua kartu", true)], { mode: "hand" })) {
      s.deck.push(...s.hand.splice(0));
      shuffle(s.deck);
      s.hand = s.deck.splice(0, 6);
      yield* ask(p, "Tangan pengganti", "Enam kartu ini wajib disimpan.", [skip("Siap bermain")], { mode: "hand" });
    }
  }
  const { camp, sc } = config;
  if (!sc) {
    for (let i of [87, 90]) S.stage.push(take(S.enc, S.enc.find(by(i))));
    shuffle(S.enc);
  }
  if (camp && !camp.mini && sc < 3) {
    let m = piece(131, S.first);
    S.team.push(m);
    for (let [i, id] of camp.items || []) {
      let h = heroes().find(by(id));
      if (h) yield* attach2(h, card(i));
    }
    if (sc === 2) yield* attach2(yield* previewChoice(pick(S.first, "Appointed by Fate", "Pilih satu pahlawan untuk menerima bekal tambahan." + fateHint(camp), heroes()), { panel: "equip", card: printedGear(134) }), card(134));
  }
  if (sc === 1) {
    for (let p of order()) if (live(p)) yield* reveal2();
    if (!enemies().some(by(93))) {
      let c = S.enc.find(by(93));
      if (c) {
        S.stage.push(take(S.enc, c));
        shuffle(S.enc);
      }
    }
  }
  if (sc === 2) {
    for (let i of [115, 116, 117]) {
      let o = card(i);
      S.stage.push(o);
      yield* reveal2(o);
    }
    let a = heroes();
    if (!a.length) win(false, "Tidak ada pahlawan yang tersisa.");
    S.prison = take(S.team, a.find(by(camp?.prison ?? -1)) || a[Math.floor(rand() * a.length)]);
    tell(S.prison.name + " menjadi tawanan.", 125);
    if (camp && S.team.some(by(131))) S.mendor = take(S.team, S.team.find(by(131)));
  }
  if (S.paths) teamPaths.afterHands();
  if (sc === 4) yield* teamCave.setup();
  S.setting = false;
}
