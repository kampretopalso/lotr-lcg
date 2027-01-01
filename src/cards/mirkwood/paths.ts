import { changeResources } from '../../engine/cards'
import { requiredAt } from '../../engine/table'
import { asAttachment } from "../../engine/effects"
import { M } from "./ids"
// Campaign pool and decisions are replayed from the chapter's immutable input.
// Adaptations have Setup, not Permanent. The owner reselects a hero each chapter.
export function initPaths({ darkChapter, card }: MirkwoodAPI, S: GameState, camp: Campaign, sc: number) {
  if (!darkChapter(camp, sc) && !camp?.rangerFrom) return;
  S.paths = structuredClone(camp.paths || { adapt: [], used: [], burdens: [], tokens: 0, waste: [], ranger: [] });
  if (!darkChapter(camp, sc)) return;
  S.paths.burdens.push(sc === 3 ? M.stalk : M.shiny);
  for (const i of S.paths.burdens) S.enc.push(card(i))
}
export function pathResolution(state: GameState, camp: Campaign) {
  const pool = camp.paths = structuredClone(state.paths);
  if (state.sc === 3 && pool.tokens >= 6) pool.burdens.push(M.guilt);
  if (state.sc === 4) camp.completed = true;
  return state.sc === 3 ? [...pool.adapt, ...pool.burdens] : [M.shiny, ...(pool.waste.length ? [M.waste] : []), ...(pool.ranger.length ? [M.ranger] : [])]
}
export function pathRules({ state, C, allows, by, card, clean, darkChapter, effects15, has, heroes, life, locations, oathMine, pull, take, shuffle, stageProtected, timing13, withMendor }: MirkwoodAPI, { players, seat, pick, yes, choice, make, attach, detach, hit, heal, progress, draw, reveal, raise, log }: PathOps) {
  const owned = (p: Seat) => oathMine(p, heroes());
  function* setup(): Step {
    if (!state().paths) return;
    const pool = state().paths, camp = state().cfg.camp;
    if (camp.full && state().sc >= 3) {
      // Reattach only the permanent cards still in the pool to their named heroes.
      for (const [i, id] of camp.items) {
        const h = heroes().find(by(id));
        if (h && [133, 137].includes(i)) yield* attach(h, card(i))
      }
      if (withMendor(camp)) {
        state().team.push(make(131, requiredAt(players(), 0)));
        log('Mendor bergabung dengan pemain pertama atas hasil kampanye inti.', 131)
      }
    }
    for (const p of players()) {
      const s = seat(p);
      if (!state().cfg.camp.log.length && state().cfg.camp.rangerFrom &&
        (yield* yes(p, 'Ranger Sense', 'Hadiah kampanye sebelumnya. Kocok satu salinan ke dek sebelum menentukan tangan awal?', 'Tambahkan Ranger Sense'))) pool.ranger.push(p);
      if (pool.ranger.includes(p)) {
        s.deck.push(...s.hand.splice(0), make(M.ranger, p)); shuffle(s.deck); s.hand = s.deck.splice(0, 6)
      }
      if (!darkChapter(camp, state().sc)) continue;
      if (state().sc === 3) {
        const choices = M.adapt.filter(i => !pool.adapt.includes(i)).map(i => make(i, p));
        const a = yield* pick(p, 'Pilih Adaptation', 'Satu salinan tiap jenis untuk tim. Ikon bekal berlaku selama terpasang. Aksi hanya sekali sepanjang kampanye.', choices, false, c => c.icon + ' · ' + (c.effect_summary.split('Aksi — ')[1] ?? c.effect_summary).split(' Batas')[0]);
        pool.adapt[p] = a.i
      }
      const a = make(requiredAt(pool.adapt, p), p);
      const h = yield* pick(p, a.name, 'Pilih pahlawanmu untuk mendapat ikon ' + a.icon + '. ' + (pool.used.includes(a.i) ? 'Aksi sudah dipakai di The Oath.' : a.effect_summary), owned(p));
      yield* attach(h, a);
      (pool.hosts ??= [])[p] = h.i
    }
  }
  function afterHands() {
    if (!darkChapter(state().cfg.camp, state().sc) || state().sc !== 4) return;
    for (const p of players()) {
      seat(p).hand.push(make(M.waste, p)); state().paths.waste.push(p)
    }
    log('No Time to Waste! · Setiap pemain mendapat satu kartu setelah tangan awal ditetapkan.', M.waste)
  }
  function* resolve(): Step {
    if (!state().end?.win || !darkChapter(state().cfg.camp, state().sc) || state().sc !== 4) return;
    const pool = state().paths;
    pool.high = Math.max(...(state().players || [state()]).map(s => s.threat));
    if (pool.high >= 40) return;
    // Finish only after all available seats have recorded their individual choice.
    const won = state().end!; state().end = null;
    for (const p of players()) {
      if (pool.ranger.includes(p)) continue;
      if (yield* yes(p, 'Ranger Sense', 'Ancaman tertinggi ' + pool.high + ' di bawah 40. Tambahkan satu salinan ke dek dan kumpulan kampanye? Hadiah untuk kampanye berikutnya tetap tersedia.', 'Terima Ranger Sense')) {
        seat(p).deck.push(make(M.ranger, p)); pool.ranger.push(p)
      }
    }
    state().end = won
  }
  function endRound() {
    if (!darkChapter(state().cfg.camp, state().sc)) return;
    if (state().sc === 3) {
      const n = ++state().paths.tokens;
      log('The Oath · ' + n + ' token akhir ronde. ' + (n >= 6 ? 'Kemenangan akan membawa Guilty Conscience.' : 'Sisa ' + (6 - n) + ' ronde sebelum beban tambahan.'), M.oath)
    }
    if (!timing13()) for (const h of heroes()) if (has(h, M.guilt)) raise(h.ctrl ?? 0, 2, requiredAt(C, M.guilt).name)
  }
  const tacticsTargets = (p: Seat) => oathMine(p, state().fight).filter(c => !effects15() || allows(c, 'damage', 'player'));
  function actions(p: Seat) {
    if (!state().paths) return [];
    const options = [];
    for (const h of owned(p)) for (const a of h.a) {
      if (state().paths.used.includes(a.i)) continue;
      if (a.i === M.guilt && h.r >= 2 ||
        a.i === M.lore && seat(p).hand.length >= 3 && heroes().some(x => x.d) ||
        a.i === M.tactics && tacticsTargets(p).length ||
        a.i === M.spirit && !h.t && locations().some(l => !stageProtected(l)) ||
        a.i === M.lead && h.r && heroes().some(x => x.t)) options.push(a)
    }
    return options
  }
  function* use(p: Seat, a: Unit): Step<boolean | void> {
    const h = owned(p).find(x => x.a.includes(a)), i = a.i, t = a.name, s = seat(p);
    if (!h || !actions(p).includes(a)) return false;
    if (i === M.guilt) { changeResources(h,-2); yield* detach(a); return }
    const list = i === M.lore ? heroes().filter(x => x.d) : i === M.lead ? heroes().filter(x => x.t) : i === M.spirit ? locations().filter(l => !stageProtected(l)) : tacticsTargets(p);
    const k = yield* pick(p, t, a.effect_summary + (i === M.tactics && life(h) === 1 ? ' Perhatian, ' + h.name + ' akan gugur.' : ''), list, true);
    if (!k) return false;
    state().paths.used.push(i); log(t + ' · Aksi sekali per kampanye dicatat di jurnal.', i);
    if (i === M.lead) { changeResources(h,-1); k.t = false; log(k.name + ' siap kembali.', i) }
    if (i === M.spirit) { h.t = true; yield* progress(3, k) }
    if (i === M.tactics) { yield* hit(h, 1, t); yield* hit(k, 3, t) }
    if (i === M.lore) {
      for (let j = 1; j <= 3; j++) {
        const c = yield* pick(p, t, 'Buang kartu ' + j + ' dari 3 untuk memulihkan ' + k.name + '.', s.hand);
        s.bin.push(take(s.hand, c))
      }
      heal(k, k.d)
    }
  }
  function* event(p: Seat, c: Unit): Step<boolean | void> {
    const s = seat(p), waste = c.i === M.waste;
    const special = yield* choice(p, c.name, c.effect_summary, waste ? 'Keluarkan · −3 ancaman tim dan buka kartu' : 'Keluarkan · Pilih dari 4 kartu', 'Tarik 1 kartu · Simpan di kumpulan');
    if (!special) { s.bin.push(c); draw(p, 1); return }
    pull(waste ? state().paths.waste : state().paths.ranger, c.owner ?? p);
    (state().paths.spent ??= []).push([p, c.i]);
    log(c.name + ' dikeluarkan dari permainan dan kumpulan kampanye.', c.i);
    if (waste) {
      for (const j of players()) raise(j, -3, c.name);
      yield* reveal()
    } else {
      const a = s.deck.splice(0, 4);
      if (!a.length) return;
      const k = yield* pick(p, c.name, 'Ambil satu kartu ke tangan.', a);
      s.hand.push(take(a, k));
      const order = [];
      while (a.length > 1) order.push(take(a, yield* pick(p, c.name, 'Pilih kartu urutan ' + (order.length + 1) + ' dari atas dek.', a)));
      s.deck.unshift(...order, ...a)
    }
  }
  function* treachery(c: Unit): Step<boolean> {
    if (c.i === M.shiny) {
      for (const p of players()) {
        if (yield* yes(p, c.name, 'Setiap pahlawanmu mendapat 1 bekal. Ancamanmu naik dari ' + seat(p).threat + ' menjadi ' + (seat(p).threat + 5) + '.', 'Ambil bekal dan +5 ancaman')) {
          for (const h of owned(p)) changeResources(h,1);
          raise(p, 5, c.name)
        }
      }
      return false
    }
    const high = Math.max(...heroes().map(h => h.threat_cost ?? 0));
    const a = heroes().filter(h => h.threat_cost === high);
    const h = a.length === 1 ? a[0]! : yield* pick(requiredAt(players(), 0), c.name, 'Biaya ancaman tertinggi seri di ' + high + '. Pemain pertama menentukan penerima.', a);
    if (!h) return false;
    asAttachment(c);
    yield* attach(h, c); return true
  }
  function stalk() {
    const source = state().enc.some(by(94)) ? state().enc : state().ed.some(by(94)) ? state().ed : null;
    const sniper = source ? take(source, source.find(by(94))) : card(154);
    clean(sniper); state().stage.push(sniper); shuffle(state().enc);
    log('Stalking Goblin · Goblin Sniper dari ' + (source === state().enc ? 'dek pertemuan' : source ? 'buangan' : 'koleksi') + ' masuk area ancaman.', M.stalk)
  }
  function shadow(e: Unit, c: Unit) {
    pull(e.sh, c); clean(c); state().stage.push(c);
    log('Bayangan · Stalking Goblin masuk area ancaman.', M.stalk)
  }
  return { setup, afterHands, resolve, endRound, actions, use, event, treachery, stalk, shadow }
}
