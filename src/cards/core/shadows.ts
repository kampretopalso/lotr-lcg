export const solo: Hooks<"solo", "shadow"> = [
  [[73], function* soloKingSpider({ exhaust }, { s, un }) {
    yield* exhaust(un ? 2 : 1, s.name);
  }],
  [[74], function* soloHummerhorns({ splash }, { S, s, un }) {
    yield* splash([...S.team], un ? 2 : 1, s.name);
  }],
  [[75], function* soloUngoliantsSpawn({ threat }, { s, un }) {
    threat(un ? 8 : 4, "Bayangan " + s.name);
  }],
  [[80], function* soloDolGuldurOrcs(_, { S, un }) {
    S.extra += un ? 3 : 1;
  }],
  [[83, 87, 110], function* soloDrivenbyShadow({ board, detach, gear, permanent, pick }, { s, defs, un }) {
    let a;
    a = (s.i === 83 && !un ? defs.flatMap((h) => h.a) : gear().filter((x) => x.i !== 79)).filter((x) => !permanent(x));
    if (un && s.i !== 87) {
      for (let x of a) yield* detach(x);
    } else if (a.length) yield* detach(yield* pick(s.name, "Pilih satu perlengkapan yang dilepas.", a, false, (x) => board().find((h) => h.a.includes(x))?.name));
  }],
  [[88], function* soloEastBightPatrol({ threat }, { S, s, un }) {
    S.extra++;
    if (un) threat(3, "Bayangan " + s.name);
  }],
  [[92], function* soloWolfRider({ batchRules, enemyAttack, note, pull }, { S, s, e }) {
    pull(e.sh, s);
    if (!batchRules()) {
      S.wolves.push(s);
      return;
    }
    const keys = ["attacking", "extra", "ignore", "oathRepeat", "oathReturn", "returnOnKill", "threatOnHit"] as const;
    const parent = keys.map((k) => [k, S[k], Object.hasOwn(S, k)] as const);
    note("Wolf Rider menyela serangan " + e.name + ".");
    try {
      yield* enemyAttack(s, true);
      if (!S.ed.includes(s)) S.wolves.push(s);
    } finally {
      for (const [key, value, exists] of parent) if (exists) Object.assign(S, { [key]: value });
      else delete S[key];
    }
    note("Lanjutkan serangan " + e.name + ".");
  }],
  [[96], function* soloWargs(_, { S, un }) {
    S.extra += un ? 2 : 1;
  }],
  [[97], function* soloDespair(_, { S }) {
    S.ignore = true;
  }],
  [[100], function* soloMistyMountainGoblins(_, { S, un }) {
    S.progress = Math.max(0, S.progress - (un ? 3 : 1));
  }],
  [[101], function* soloMassingatNight({ deal, supportShadow }, { e }) {
    yield* supportShadow(e, deal(e));
  }],
  [[104], function* soloEasternCrows(_, { S }) {
    S.extra += S.threat >= 35 ? 2 : 1;
  }],
  [[106], function* soloPursuedbyShadow({ allies, explain, leave, pick, pursuedTargets, threat }, { s }) {
    let k;
    const { choices, raise } = pursuedTargets(allies());
    k = yield* pick(s.name, "Kembalikan sekutu lelah ke tangan.", choices);
    if (k) yield* leave(k, "return");
    else if (raise) threat(3, "Bayangan " + s.name);
    else explain(s.name, "Bayangan", ["Mendor lelah, tetapi tidak bisa kembali ke tangan pemain."], s.shadow_summary, 106);
  }],
  [[111], function* soloUndertheShadow({ threat }, { S, s }) {
    threat(S.fight.length, "Bayangan " + s.name);
  }],
  [[112], function* soloIronShackles({ attachmentForm, effects15, explain, pull }, { S, s, e }) {
    pull(e.sh, s);
    S.iron.push(attachmentForm(s));
    explain(s.name, "Bayangan", [effects15() ? "Buang Iron Shackles sebagai pengganti seluruh tarikan berikutnya." : "Tarikan berikutnya dibatalkan seluruhnya."], s.effect_summary, 112);
  }],
  [[135], function* soloUngoliantsSwarm({ engage, pull }, { s, e }) {
    pull(e.sh, s);
    yield* engage(s);
  }],
  [[136], function* soloLingeringVenom({ hurt }) {
    hurt().forEach((h) => h.t = true);
  }]
];
export const team: Hooks<"team", "shadow"> = [
  [[73], function* teamKingSpider({ exhaust2 }, { p, t, u }) {
    yield* exhaust2(p, u ? 2 : 1, t);
  }],
  [[74], function* teamHummerhorns({ mine, splash2 }, { p, t, u }) {
    yield* splash2(mine(p), u ? 2 : 1, t);
  }],
  [[75], function* teamUngoliantsSpawn({ threat2 }, { p, t, u }) {
    threat2(p, u ? 8 : 4, t);
  }],
  [[80], function* teamDolGuldurOrcs(_, { u, ctx }) {
    ctx.extra += u ? 3 : 1;
  }],
  [[83, 87, 110], function* teamDrivenbyShadow({ detach2, gear, mine, permanent, pick }, { p, i, t, defs, u }) {
    let a;
    a = (i === 83 && !u ? defs.flatMap((h) => h.a) : mine(p, gear()).filter((x) => x.i !== 79)).filter((x) => !permanent(x));
    if (u && i !== 87) {
      for (let x of a) yield* detach2(x);
    } else if (a.length) yield* detach2(yield* pick(p, t, "Pilih perlengkapan yang dibuang.", a));
  }],
  [[88], function* teamEastBightPatrol({ threat2 }, { p, t, u, ctx }) {
    ctx.extra++;
    if (u) threat2(p, 3, t);
  }],
  [[92], function* teamWolfRider({ batchRules, deal2, defend, live, pull, tell }, { S, s, e, p, ctx }) {
    pull(e.sh, s);
    if (!batchRules()) {
      ctx.wolves.push(s);
      return;
    }
    const previous = S.wolf;
    tell("Wolf Rider menyela serangan " + e.name + ".", 92);
    try {
      S.wolf = s;
      s.ctrl = p;
      yield* deal2(s, p);
      yield* defend(p, s, true, ctx.riders ??= []);
      if (S.wolf === s) {
        s.ctrl = null;
        ctx.riders.push(s);
      }
    } finally {
      S.wolf = previous;
    }
    if (live(p)) tell("Lanjutkan serangan " + e.name + ".", e.i);
  }],
  [[96], function* teamWargs(_, { u, ctx }) {
    ctx.extra += u ? 2 : 1;
  }],
  [[97], function* teamDespair(_, { ctx }) {
    ctx.ignore = true;
  }],
  [[100], function* teamMistyMountainGoblins(_, { S, u }) {
    S.progress = Math.max(0, S.progress - (u ? 3 : 1));
  }],
  [[101], function* teamMassingatNight({ deal2, order }, { e, p }) {
    for (let _ of order()) yield* deal2(e, p);
  }],
  [[104], function* teamEasternCrows({ seat }, { p, ctx }) {
    ctx.extra += seat(p).threat >= 35 ? 2 : 1;
  }],
  [[106], function* teamPursuedbyShadow({ allies, leave2, mine, pick, pursuedTargets, tell, threat2 }, { p, t }) {
    let k;
    const { choices, raise } = pursuedTargets(mine(p, allies()));
    k = yield* pick(p, t, "Kembalikan satu sekutu lelah ke tangan pemiliknya.", choices);
    if (k) yield* leave2(k, "hand");
    else if (raise) threat2(p, 3, t);
    else tell(t + " · Mendor lelah, tetapi tidak bisa kembali ke tangan pemain.", 106);
  }],
  [[111], function* teamUndertheShadow({ foes, threat2 }, { p, t }) {
    threat2(p, foes(p).length, t);
  }],
  [[112], function* teamIronShackles({ attachmentForm, pull, seat }, { S, s, e }) {
    pull(e.sh, s);
    seat(S.first).iron.push(attachmentForm(s));
  }],
  [[135], function* teamUngoliantsSwarm({ engage2, pull }, { s, e, p }) {
    pull(e.sh, s);
    yield* engage2(s, p);
  }],
  [[136], function* teamLingeringVenom({ mine }, { p }) {
    mine(p).filter((h) => h.d).forEach((h) => h.t = true);
  }]
];
