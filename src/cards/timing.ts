import { requiredAt } from '../engine/table'
import { O, B, M } from "./mirkwood/ids";
export function* combatEnd13({ C, by, forced13, has, heroes }: SharedAPI, S: GameState, decide: Decide, log: Log, snipe: (e: Unit) => Step, revealCard: () => Step): Step {
  const events = [];
  for (const e of S.stage.filter(by(94))) events.push({ id: 94, label: e.name, text: "Tiap pemain memberi 1 luka kepada satu karakternya.", run: () => snipe(e) });
  if (S.sc === 4) for (const h of heroes().filter((h2) => h2.t && has(h2, B.eyes))) {
    events.push({ id: B.eyes, label: requiredAt(C, B.eyes).name + " · " + h.name, text: "Pahlawan lelah saat pertempuran berakhir. Buka 1 kartu.", run: () => revealCard() });
  }
  yield* forced13("Akhir pertempuran", events, decide, log);
}
export function* roundEnd13({ forced13, heroes }: SharedAPI, S: GameState, decide: Decide, log: Log, raise: Raise, hit: Hit): Step {
  const events = [];
  for (const h of heroes()) for (const a of h.a.filter((x) => [116, 117, M.guilt].includes(x.i))) {
    const p = h.ctrl ?? 0, wound = a.i === 117;
    events.push({
      id: a.i, label: a.name + " · " + h.name, text: wound ? "Berikan 1 luka." : "Naikkan ancaman pengendali sebanyak 2.", run: function*() {
        if (wound) {
          if (S.team.includes(h)) yield* hit(h, 1, a.name);
        } else raise(p, 2, a.name);
      }
    });
  }
  yield* forced13("Efek akhir ronde", events, decide, log);
}
export function* afterShadows14({ C, enemies, forced13, oathReturn }: SharedAPI, S: GameState, e: Unit, ctx: AttackContext, decide: Decide, log: Log, repeat: () => Step): Step {
  const events = [];
  if (ctx.oathReturn) events.push({
    id: O.speed, label: requiredAt(C, O.speed).name, text: "Kembalikan " + e.name + " ke area ancaman.", run: function*() {
      if (S.fight.includes(e)) oathReturn(e);
    }
  });
  for (let i = 0; i < Number(ctx.oathRepeat); i++) events.push({ id: O.runners, label: requiredAt(C, O.runners).name, text: e.name + " menyerang lagi dengan bayangan baru.", run: repeat });
  delete ctx.oathRepeat;
  delete ctx.oathReturn;
  if (events.length && enemies().includes(e)) yield* forced13("Sesudah serangan", events, decide, log);
}
export function* mendorResponse({ by }: SharedAPI, S: GameState, players: Order, ask: (c: Unit) => Step<Pass>, drawCard: (p: Seat, n: number) => void): Step {
  const m = S.team.find(by(131));
  if (m?.t && (yield* ask(m))) {
    m.t = false;
    for (const p of players()) drawCard(p, 1);
  }
}
export function* soloSniper13({ caused, damage, pick }: SoloAPI, S: GameState, e: Unit): Step {
  yield* caused(e.i, damage(yield* pick(e.name, "Pilih karakter untuk menerima 1 luka.", S.team), 1));
}
export function* supportShadow({ applyEffect, ask, gear, opt, yes }: SoloAPI, e: Unit, s: Unit | undefined): Step {
  if (!s) return;
  for (let a of gear().filter((x) => x.i === 34 && !x.t)) {
    if (yield* yes(a.name, "Intip bayangan baru milik " + e.name + " tanpa membukanya?", "Intip")) {
      applyEffect(34, () => a.t = true);
      yield* ask(s.name, s.shadow_summary || "Tidak ada efek bayangan.", [opt("Lanjut", true)]);
      break;
    }
  }
}
