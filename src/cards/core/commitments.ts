import { changeResources, controllerOf } from '../../engine/cards'
export function* soloQuestEffects({ starters, change, optional, ordered, pick, previewChoice, progress, untap }: SoloAPI, S: GameState, sel: Unit[]): Step {
  let replies = [];
  for (let h of sel) {
    if(h.i===201) replies.push(starters.durin.elder(h));
    if (h.i === 1) replies.push({
      id: 1, text: "Beri 1 bekal kepada pahlawan peserta misi.", run: function*() {
        let target = yield* previewChoice(pick("Théodred", "Beri 1 bekal kepada pahlawan peserta misi. Aragorn bisa memakainya untuk siap lagi.", sel.filter((x) => x.type === "Hero" && S.team.includes(x)), true), { panel: "gift", card: h });
        if (target) change(target, 1);
      }
    });
    if (h.i === 0) replies.push(optional(0, "Bayar 1 bekal Aragorn agar siap lagi tanpa meninggalkan misi.", function*() {
      change(h, -1);
      untap(h);
    }, { when: () => h.t && h.r > 0, button: "Siapkan Aragorn" }));
    if (h.i === 58) replies.push(optional(58, "Tambahkan 1 kemajuan di lokasi aktif.", function*() {
      yield* progress(1, S.loc);
    }, { when: () => !!S.loc }));
    if (h.i === 59) replies.push(optional(59, "Tambahkan 1 kemajuan di setiap lokasi di area ancaman.", function*() {
      for (let l of S.stage.filter((k) => k.type === "Location")) yield* progress(1, l);
    }, { when: () => S.stage.some((k) => k.type === "Location") }));
  }
  yield* ordered("Respons peserta misi", replies);
}
// Older journals resolve in printed order. Current teams use questResponses13.
export function* legacyTeamQuestEffects({ by, pick, previewChoice, progress2, questers, tell, yn }: TeamAPI, S: GameState, groups: Unit[]): Step {
  for (let h of groups.filter(by(1))) {
    let k = yield* previewChoice(pick(controllerOf(h), h.name, "Berikan 1 bekal kepada satu pahlawan peserta.", questers().filter((x) => x.type === "Hero"), true), { panel: "gift", card: h });
    if (k) {
      changeResources(k,1);
      tell(k.name + " menerima 1 bekal dari Théodred.", 1);
    }
  }
  for (let h of groups) {
    if (h.i === 0 && h.t && h.r && (yield* previewChoice(yn(controllerOf(h), h.name, "Bayar 1 bekal agar Aragorn siap kembali?"), { panel: "fixed", card: h, host: h, cost: 1 }))) {
      h.t = false;
      changeResources(h,-1);
      tell("Aragorn siap dan tetap ikut misi.", 0);
    }
    if (h.i === 58 && S.loc && (yield* yn(controllerOf(h), h.name, "Tambah 1 kemajuan di lokasi aktif?"))) yield* progress2(1, S.loc);
    if (h.i === 59 && S.stage.some((l) => l.type === "Location") && (yield* yn(controllerOf(h), h.name, "Tambah 1 kemajuan pada setiap lokasi di area?"))) for (let l of S.stage.filter((x) => x.type === "Location")) yield* progress2(1, l);
  }
}
