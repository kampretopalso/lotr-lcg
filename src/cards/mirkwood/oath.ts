import { requiredAt } from '../../engine/table'
import { O } from "./ids"
// The Oath uses the same rules in the solo and shared-table runners.
// Controllers supply only the UI decisions and seat-specific zone operations.
export function oathRules({ state, C, allies, batchRules, canEnter, modify, oathMine, oathReturn, pull, questers, rand, ready, shuffle, tired, trait }: MirkwoodAPI, { players, seat, log, pick, yes, engage, hit, discard, remove, advance, progress, enter, draw, raise, reveal, discarded }: OathOps) {
  const first = () => requiredAt(players(), 0);
  function* search(p: Seat, title: string, kind: string, area = false): Step<Unit | void> {
    const choices = [...state().enc, ...state().ed].filter(c => trait(c, kind))
      .sort((a, b) => a.i - b.i).filter((c, i, a) => !i || a[i - 1]!.i !== c.i);
    const c = yield* pick(p, title, 'Pilih ' + kind + ' dari dek pertemuan atau buangan. ' + (area ? 'Tambahkan ke area ancaman.' : 'Kartu ini langsung menghadapimu.'), choices, false,
      c => c.type === 'Location' ? c.quest_points + ' kemajuan · ' + (c.i === O.trail ? 'Syarat tahap II' : c.threat + ' ancaman') : c.attack + ' serang · ' + c.hit_points + ' nyawa');
    if (!c) { log('Tidak ada kartu ' + kind + ' yang dapat ditemukan.'); return }
    pull(state().enc, c); pull(state().ed, c);
    if (area) { state().stage.push(c); log(c.name + ' masuk area ancaman.', c.i) }
    else yield* engage(c, p);
    return c
  }
  function* stage(): Step {
    const ps = players(), title = requiredAt(C, state().q).name;
    if (state().q === O.forest) {
      for (const p of ps) yield* search(p, title, 'Forest', true)
    } else if (state().q === O.rear) {
      state().stage.push(state().oathTroop!); state().oathTroop = null;
      log('Goblin Troop memasuki area ancaman. Kalahkan pasukan itu dan kumpulkan 6 kemajuan.', O.troop);
      for (const p of ps.slice(1)) yield* search(p, title, 'Goblin', true)
    }
    shuffle(state().enc)
  }
  function* trail(): Step {
    // Check the victory display even when the last point was placed on a
    // staging location (or no progress spilled over from the active location).
    yield* advance();
    if (yield* yes(first(), requiredAt(C, O.trail).name, 'Tambahkan 6 kemajuan pada ' + requiredAt(C, state().q).name + '?' + (state().loc ? ' Isi ' + state().loc!.name + ' terlebih dahulu.' : ''), 'Tambah 6 kemajuan')) {
      log('Goblin Trail · tambahkan 6 kemajuan.', O.trail);
      yield* progress(6)
    }
  }
  function* engaged(e: Unit, p: Seat): Step {
    if (e.i === O.great) {
      const h = yield* pick(p, e.name, 'Lelahkan satu karaktermu.', oathMine(p, ready()));
      if (h) { h.t = true; log(e.name + ' · ' + h.name + ' lelah.', e.i) }
    }
    if (e.i === O.wargs && state().enc.length) {
      const c = state().enc.shift()!; log(e.name + ' · ' + c.name + ' dibuang dari dek pertemuan.', e.i);
      if (trait(c, 'Goblin')) yield* engage(c, p); else state().ed.push(c)
    }
  }
  function* den(c: Unit, p: Seat): Step<boolean | void> {
    const spider = yield* search(p, c.name, 'Spider');
    shuffle(state().enc);
    if (spider) { yield* remove(c); log(c.name + ' dibuang karena ' + spider.name + ' menghadapimu.', c.i) }
  }
  function canTravel(c: Unit) {
    if (c.i === O.grove) return players().every(p => seat(p).hand.length);
    if (c.i === O.trail || c.i === O.camp) return state().enc.length > 0;
    return true
  }
  function* travelCost(c: Unit): Step {
    if (c.i === O.grove) {
      for (const p of players()) {
        const s = seat(p); s.bin.push(s.hand.splice(Math.floor(rand() * s.hand.length), 1)[0]!)
      }
      log('Tangled Grove · tiap pemain membuang 1 kartu acak dari tangan.', c.i)
    }
    if (c.i === O.trail) yield* reveal();
    if (c.i === O.camp) {
      const x = state().enc.shift()!, enemy = x.type === 'Enemy';
      (enemy ? state().stage : state().ed).push(x);
      log(c.name + ' · ' + x.name + (enemy ? ' masuk area ancaman tanpa dibuka.' : ' masuk buangan.'), c.i)
    }
  }
  function* traveled(c: Unit): Step {
    const p = first(), s = seat(p);
    if (c.i === O.gate && (yield* yes(p, c.name, 'Pemain pertama menarik 2 kartu?', 'Tarik 2 kartu'))) draw(p, 2);
    if (c.i === O.camp && s.deck.length && (yield* yes(p, c.name, 'Buang kartu teratas dekmu? Jika sekutu, masukkan ke meja.', 'Buang kartu'))) {
      const x = s.deck.shift()!; s.bin.push(x); log(c.name + ' · ' + x.name + ' dibuang.', c.i);
      if (x.type === 'Ally' && canEnter(x)) yield* enter(p, x, s.bin)
      yield* discarded(p,[x])
    }
  }
  function* whenRevealed(c: Unit): Step<boolean> {
    const ps = players(), title = c.name;
    switch (c.i) {
      case O.speed: {
        let returned = false;
        for (const p of ps) {
          const e = yield* pick(p, title, 'Kembalikan satu musuh yang menghadapimu ke area ancaman.', oathMine(p, state().fight));
          if (e) { oathReturn(e); returned = true; log(e.name + ' kembali ke area ancaman.', c.i) }
        }
        if (!returned) {
          log('Tidak ada musuh yang kembali. Surprising Speed mendapat Doomed 1 dan Surge.', c.i);
          for (const p of ps) raise(p, 1, title);
          return true
        }
        break
      }
      case O.scavengers: {
        let total = 0;
        for (const p of ps) {
          const s = seat(p), x = s.deck.shift();
          if (x) { s.bin.push(x); total += Number(x.cost) || 0; yield* discarded(p,[x]) }
        }
        modify(c, 'r', total, c.i); log(title + ' · +' + total + ' ancaman dari biaya kartu yang dibuang hingga akhir fase.', c.i);
        break
      }
      case O.upon:
        for (const p of ps) yield* search(p, title, 'Goblin');
        shuffle(state().enc); break;
      case O.eyes:
        for (const p of ps) {
          const list = oathMine(p, questers());
          if (!list.length) continue;
          const h = yield* pick(p, title, 'Buang satu peserta misimu atau pilih Lewati untuk menaikkan ancamanmu ' + list.length + '.', list, true);
          if (h) yield* discard(h); else raise(p, list.length, title)
        }
        break;
      case O.arrows: {
        const h = yield* pick(first(), title, 'Pilih satu karaktermu yang menerima 2 luka.', oathMine(first(), state().team));
        if (h) yield* hit(h, 2, title); break
      }
    }
    return false
  }
  function* shadow(s: Unit, p: Seat, un: boolean, ctx: AttackContext): Step {
    const title = s.name;
    switch (s.i) {
      case O.spiders: {
        const h = yield* pick(p, title, 'Lelahkan satu karakter' + (un ? ' dan berikan 2 luka kepadanya.' : '.'), oathMine(p, ready()));
        if (h) { h.t = true; if (un) yield* hit(h, 2, title) }
        break
      }
      case O.great: case O.arrows: {
        const h = yield* pick(p, title, 'Pilih satu karakter' + (s.i === O.great ? ' lelah' : '') + ' untuk menerima 1 luka.', oathMine(p, s.i === O.great ? tired() : state().team));
        if (h) yield* hit(h, 1, title); break
      }
      case O.speed: ctx.extra++; ctx.oathReturn = true; break;
      case O.troop: ctx.extra += 2; break;
      case O.runners: ctx.oathRepeat = batchRules() ? Number(ctx.oathRepeat || 0) + 1 : true; break;
      case O.upon: ctx.extra += oathMine(p, state().fight).filter(e => trait(e, 'Goblin')).length; break;
      case O.eyes: if (un) {
        const a = yield* pick(p, title, 'Buang satu sekutumu karena serangan tidak dibela.', oathMine(p, allies()));
        if (a) yield* discard(a)
      } break
    }
  }
  return { stage, trail, engaged, den, canTravel, travelCost, traveled, whenRevealed, shadow }
}
