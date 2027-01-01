import { requiredAt } from '../../engine/table'
export function* do_travel({ applyEffect, by, caused, cue, draw, explain, fx, heroes, locations, match, note, orc, pick, priorRules, progress, take, rand, ready, response, reveal, soloCave, soloOath, tired, untap, yes }: SoloAPI, S: GameState): Step {
  if (S.loc) return;
  let a = locations().filter((l2) => (S.sc !== 4 || soloCave.canTravel(l2)) && (S.sc !== 3 || soloOath.canTravel(l2)) && (l2.i !== 76 || heroes().some((k) => !k.t)) && (l2.i !== 85 || S.hand.length >= 2) && (l2.i !== 77 || S.enc.length || priorRules()));
  let required = a.filter(by(99));
  let l = (required.length > 1 ? yield* pick("The East Bight", "Perjalanan wajib. Pilih salah satu lokasi ini.", required) : required[0]) || (yield* pick("Pilih lokasi", "Lokasi aktif berhenti menyumbang ancaman. Selesaikan lokasinya sebelum maju di misi.", a, true, (c) => (c.quest_points ?? 0) - c.p + " langkah"));
  if (!l) return;
  if (S.sc === 4) yield* soloCave.travelCost(l);
  if (S.sc === 3) yield* soloOath.travelCost(l);
  if (l.i === 76) {
    let h = yield* pick(l.name, "Lelahkan satu pahlawan.", heroes().filter((c) => !c.t));
    applyEffect(76, () => h.t = true, "Biaya perjalanan");
  }
  if (l.i === 85) applyEffect(85, () => {
    for (let i = 0; i < 2; i++) S.bin.push(S.hand.splice(Math.floor(rand() * S.hand.length), 1)[0]!);
    note(l.name + " · Buang " + S.bin.slice(-2).map((x) => x.name).join(" dan "));
  }, "Biaya perjalanan");
  if (l.i === 77) {
    explain(l.name, "Biaya perjalanan", ["Buka kartu pertemuan sebelum menjadikan lokasi ini aktif."], l.effect_summary, l.i);
    yield* reveal();
  }
  S.loc = take(S.stage, l);
  cue("travel", l);
  note("Berjalan ke " + l.name + ".");
  fx("ready", l);
  if (S.sc === 3) yield* soloOath.traveled(l);
  if (l.i === 114) applyEffect(114, orc, "Wajib", "Perjalanan ke Tower Gate mengubah kartu teratas dek pemain menjadi Orc Guard 1/1/1.");
  if (l.i === 90) {
    let c = yield* pick(l.name, "Siapkan satu karakter yang lelah.", tired(), true);
    if (c) applyEffect(l.i, () => untap(c));
  }
  if (l.i === 91 && (yield* yes(l.name, "Tarik dua kartu.", "Tarik kartu"))) applyEffect(91, () => draw(2));
  if (l.i === 98) yield* caused(98, progress(1, l));
  while (S.loc && ready().some((h) => match(h, "Spirit")) && (yield* response(61, "Lelahkan karakter Spirit untuk 2 kemajuan."))) {
    (yield* pick("Strength of Will", "Pilih karakter.", ready().filter((h) => match(h, "Spirit")))).t = true;
    yield* caused(61, progress(2, l));
  }
}
export function* travel2({ starters, C, actions, by, cue, draw2, free, locations, match, mine, orc2, order, ownH, pick, progress2, take, rand, response2, reveal2, risk, seat, teamCave, teamOath, tell, tired, toss, yn }: TeamAPI, S: GameState): Step {
  if (!S.loc) {
    let p = S.first, s = seat(p), ls = locations().filter((l2) => (S.sc !== 4 || teamCave.canTravel(l2)) && (S.sc !== 3 || teamOath.canTravel(l2)) && (l2.i !== 76 || order().every((j) => ownH(j).some((h) => !h.t))) && (l2.i !== 85 || s.hand.length >= 2) && (l2.i !== 77 || S.enc.length));
    let must = ls.filter(by(99)), l = yield* pick(p, "Pilih lokasi", must.length ? "The East Bight wajib dikunjungi." : "Pemain pertama memilih tujuan bersama.", must.length ? must : ls, !must.length, (c) => risk(c) + " ancaman · " + ((c.quest_points ?? 0) - c.p) + " kemajuan tersisa");
    if (l) {
      if (S.sc === 4 && !(yield* teamCave.travelCost(l))) return;
      if (S.sc === 3) yield* teamOath.travelCost(l);
      if (l.i === 76) for (let j of order()) (yield* pick(j, l.name, "Lelahkan satu pahlawanmu.", ownH(j).filter((h) => !h.t))).t = true;
      if (l.i === 85) for (let k = 0; k < 2; k++) toss(s.hand.splice(Math.floor(rand() * s.hand.length), 1)[0]!);
      if (l.i === 77) yield* reveal2();
      S.loc = take(S.stage, l);
      cue("travel", l);
      tell("Lokasi aktif · " + l.name, l.i);
      if (S.sc === 3) yield* teamOath.traveled(l);
      if (l.i === 114) for (let j of order()) orc2(j);
      if (l.i === 98) yield* progress2(1, l);
      if (l.i === 90) {
        let h = yield* pick(p, l.name, "Siapkan 1 karaktermu.", mine(p, tired()), true);
        if (h) h.t = false;
      }
      if (l.i === 91 && (yield* yn(p, l.name, "Tarik dua kartu untuk pemain pertama?"))) draw2(p, 2);
      for (let j of order()) {
        let a = () => free(j).filter((h) => match(h, "Spirit"));
        while (S.loc && a().length && (yield* response2(61, "Tambahkan 2 kemajuan dengan melelahkan karakter Spirit.", [j]))) {
          (yield* pick(j, requiredAt(C, 61).name, "Lelahkan karakter Spirit.", a())).t = true;
          yield* progress2(2, l);
        }
      }
    }
  }
  if (S.cfg.detail || order().some(p=>starters.durin.abilities(p).some(by(208)))) yield* actions("Sesudah perjalanan", "Gunakan aksi sebelum pertemuan.");
}
