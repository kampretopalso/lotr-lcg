import { requiredAt } from '../../engine/table'
import { ownerOf } from '../../engine/cards'
import { B } from "../mirkwood/ids";
export const solo: Hooks<"solo", "enter"> = [
  [[14], function* soloSonofArnor({ engage, pick }, { S, c }) {
    let k;
    k = yield* pick(c.name, "Tarik satu musuh ke hadapanmu.", S.stage.filter((x) => x.type === "Enemy"), true);
    if (k) yield* engage(k);
  }],
  [[15], function* soloSnowbournScout({ caused, locations, pick, progress, stageProtected }, { c }) {
    let k;
    k = yield* pick(c.name, "Tambahkan 1 kemajuan pada lokasi pilihan.", locations().filter((l) => !stageProtected(l)), true);
    if (k) yield* caused(15, progress(1, k));
  }],
  [[17], function* soloLongbeardOrcSlayer({ C, caused, enemies, splash, trait, yes }, { c }) {
    let orcs = enemies().filter((x) => trait(x, "Orc"));
    if (orcs.length && (yield* yes(c.name, "Berikan 1 luka kepada tiap musuh Orc?"))) yield* caused(17, splash(orcs, 1, requiredAt(C, 17).name));
  }],
  [[28], function* soloEreborHammersmith({ take, yes }, { S, c, from, temp }) {
    let k;
    if (from === S.hand && !temp) {
      k = S.bin.findLast((x) => x.type === "Attachment");
      if (k && (yield* yes(c.name, "Ambil kembali " + k.name + " dari tumpukan buangan."))) S.hand.push(take(S.bin, k));
    }
  }],
  [[30], function* soloMineroftheIronHills({ detach, gear, permanent, pick, trait }, { S, c }) {
    let k;
    k = yield* pick(c.name, "Lepas satu Condition.", gear().filter((a) => !permanent(a) && (a.i === 79 || a.i === B.eyes || trait(a, "Condition"))).concat(S.iron), true);
    if (k) yield* detach(k);
  }],
  [[72], function* soloGandalf({ C, applyEffect, ask, caused, damage, draw, gandalfTargets, life, opt, pickCards, threat }) {
    let k;
    k = yield* ask<Unit | number | null>("Gandalf", "Pilih satu efek saat Gandalf masuk permainan.", [opt("Tarik 3 kartu", 1), opt("Turunkan ancaman 5", 2), ...pickCards(gandalfTargets(), (e) => "4 luka · tersisa " + life(e) + " nyawa"), opt("Lewati", null)]);
    if (k === 1) applyEffect(72, () => draw(3), "Respons");
    else if (k === 2) applyEffect(72, () => threat(-5, requiredAt(C, 72).name), "Respons");
    else if (k && typeof k !== "number") yield* caused(72, damage(k, 4), "Respons");
  }]
];
export const team: Hooks<"team", "enter"> = [
  [[14], function* teamSonofArnor({ enemies, engage2, pick }, { p, t }) {
    let k;
    k = yield* pick(p, t, "Hadapi satu musuh.", enemies().filter((e) => e.ctrl !== p), true);
    if (k) yield* engage2(k, p);
  }],
  [[15], function* teamSnowbournScout({ locations, pick, progress2, stageProtected }, { p, t }) {
    let k;
    k = yield* pick(p, t, "Tambahkan 1 kemajuan.", locations().filter((l) => !stageProtected(l)), true);
    if (k) yield* progress2(1, k);
  }],
  [[17], function* teamLongbeardOrcSlayer({ C, enemies, splash2, trait, yn }, { p, t }) {
    if (enemies().some((e) => trait(e, "Orc")) && (yield* yn(p, t, "Lukai setiap Orc?"))) yield* splash2(enemies().filter((e) => trait(e, "Orc")), 1, requiredAt(C, 17).name);
  }],
  [[28], function* teamEreborHammersmith({ order, pick, take, seat }, { p, mode, t }) {
    let k;
    if (mode === "play") {
      k = yield* pick(p, t, "Kembalikan perlengkapan teratas ke tangan pemiliknya.", order().map((q) => seat(q).bin.findLast((x) => x.type === "Attachment")).filter(x => x !== undefined), true);
      if (k) {
        let s = seat(ownerOf(k));
        s.hand.push(take(s.bin, k));
      }
    }
  }],
  [[30], function* teamMineroftheIronHills({ detach2, gear, order, permanent, pick, seat, trait }, { p, t }) {
    let k;
    k = yield* pick(p, t, "Buang satu Condition.", gear().filter((x) => !permanent(x) && (x.i === 79 || x.i === B.eyes || trait(x, "Condition"))).concat(...order().map((j) => seat(j).iron)), true);
    if (k) yield* detach2(k);
  }],
  [[72], function* teamGandalf({ ask, choose, draw2, gandalfTargets, hurt2, options, skip, threat2 }, { p, t }) {
    let k;
    k = yield* ask<Unit | "draw" | "reduce" | null>(p, t, "Pilih satu manfaat.", [choose("Tarik 3 kartu", "draw"), choose("Turunkan ancaman 5", "reduce"), ...options(gandalfTargets(), () => "+4 luka"), skip()]);
    if (k === "draw") draw2(p, 3);
    else if (k === "reduce") threat2(p, -5, t);
    else if (k) yield* hurt2(k, 4);
  }]
];
