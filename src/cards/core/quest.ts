import { requiredAt } from '../../engine/table'
import { controllerOf } from '../../engine/cards'
import { O } from "../mirkwood/ids";
// Scenario-specific gates are evaluated at every progress or removal step.
function blocked(S: GameState, goal: SoloAPI['goal'], held: SoloAPI['held'], oathBlocked: SoloAPI['oathBlocked'], enemies: SoloAPI['enemies'], by: SoloAPI['by']) {
  if (S.setting || oathBlocked() || S.progress < goal()) return true
  switch (S.q) {
    case 120: return true // Victory comes from defeating Ungoliant’s Spawn.
    case 121: return enemies().some(by(75))
    case 122: return enemies().some(by(93))
    case 124: return enemies().length > 0
    case 125: return !held()
    case 126: return held() < 3 || S.prison || S.lostPrisoner
    case 127: return enemies().some(by(109))
    default: return false
  }
}
export function* do_check({ C, applyEffect, by, check, draw, enemies, finish, fx, goal, held, note, oathBlocked, pick, pull, rand, reveal, shuffle, soloCave, soloOath, timing13, trait, untap, yes }: SoloAPI, S: GameState): Step {
  if (S.sc === 4) return yield* soloCave.next();
  let q = S.q;
  if (blocked(S, goal, held, oathBlocked, enemies, by)) return;
  note(requiredAt(C, q).name + " selesai.");
  if ([121, 124, 127, O.rear].includes(q)) finish(true, "Semua tahap misi selesai.");
  function* mendorAfterStage(): Step {
    let m = S.team.find(by(131));
    if (m?.t && (yield* yes("Mendor", "Tahap misi selesai. Siapkan Mendor dan tarik 1 kartu?"))) applyEffect(131, () => {
      untap(m);
      draw(1);
    });
  }
  const fork = timing13() && q === 119;
  if (!fork) yield* mendorAfterStage();
  S.q = q === 119 ? rand() < 0.5 ? 120 : 121 : q + 1;
  S.progress = 0;
  note("Tahap baru · " + requiredAt(C, S.q).name);
  fx("quest", null, 0);
  if (S.sc === 3) yield* soloOath.stage();
  if (S.q === 120) {
    let a = S.enc.concat(S.ed).filter((c2) => trait(c2, "Spider")).sort((a2, b) => Number(b.i === 75) - Number(a2.i === 75) || b.i - a2.i);
    let c = yield* pick("Pilih laba-laba", "Cari di dek atau tumpukan buangan. Kalahkan Ungoliant’s Spawn untuk menang.", a.filter((c2, i) => a.findIndex(by(c2.i)) === i));
    if (c) {
      pull(S.enc, c);
      pull(S.ed, c);
      S.stage.push(c);
      shuffle(S.enc);
      note(c.name + " masuk area ancaman.");
    }
  }
  if (fork) yield* mendorAfterStage();
  if (S.q === 124) {
    S.setting = true;
    yield* reveal();
    yield* reveal();
    S.setting = false;
    yield* check();
  }
}
export function* advance({ advance: checkNext, C, by, cue, draw2, enemies, goal, held, oathBlocked, order, pick, pull, rand, reveal2, scenarios, shuffle, teamCave, teamOath, tell, timing13, trait, win, yn }: TeamAPI, S: GameState): Step {
  if (S.sc === 4) return yield* teamCave.next();
  let q = S.q;
  if (blocked(S, goal, held, oathBlocked, enemies, by)) return;
  if ([121, 124, 127, O.rear].includes(q)) win(true, "Kalian menuntaskan " + scenarios[S.sc] + ".");
  function* mendorAfterStage(): Step {
    let m = S.team.find(by(131));
    if (m?.t && (yield* yn(controllerOf(m), m.name, "Siapkan Mendor agar tiap pemain menarik 1 kartu?"))) {
      m.t = false;
      for (let p of order()) draw2(p, 1);
    }
  }
  const fork = timing13() && q === 119;
  if (!fork) yield* mendorAfterStage();
  S.q = q === 119 ? rand() < 0.5 ? 120 : 121 : q + 1;
  S.progress = 0;
  cue("quest", requiredAt(C, S.q));
  tell("Tahap baru · " + requiredAt(C, S.q).name, S.q);
  if (S.sc === 3) yield* teamOath.stage();
  if (S.q === 120) for (let p of order()) {
    let a = [...S.enc, ...S.ed].filter((c) => trait(c, "Spider")).sort((a2, b) => Number(b.i === 75) - Number(a2.i === 75));
    let e = yield* pick(p, "Pilih laba-laba", "Pilih dari dek atau buangan pertemuan. Kalahkan Ungoliant’s Spawn untuk menang.", a.filter((c, j) => a.findIndex(by(c.i)) === j));
    if (e) {
      pull(S.enc, e);
      pull(S.ed, e);
      S.stage.push(e);
      shuffle(S.enc);
    }
  }
  if (fork) yield* mendorAfterStage();
  if (S.q === 124) {
    S.setting = true;
    let n = order().length * 2;
    tell("Penyergapan · Buka " + n + " kartu, dua per pemain.", 124);
    while (n--) yield* reveal2();
    S.setting = false;
    yield* checkNext();
  }
}
