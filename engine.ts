'use strict';
const { controllerOf, ownerOf, requiredAt } = engineCore;
const cardModules = engineCore.cardRules;
const { D, E, O, B, M, soloCards, teamCards, oathRules, caveRules, pathRules, initPaths, pathResolution } = cardModules;
const C = data.cards, scenarios = Object.keys(data.meta.encounter_decks);
C.push({ name: 'Orc Guard', type: 'Enemy', traits: ['Orc'], attack: 1, defense: 1, hit_points: 1, threat: 0, engagement_cost: 0, effect_summary: 'Penjaga dari atas dek pemain.' });
// Keep every original array index, including the synthetic Orc Guard at 138.
const oathReprints = { 150: 83, 152: 79, 154: 94, 195: 28, 199: 72, 202: 30, 227:72, 229:29, 239:64 };
if (data.oath) {
  C.push(...data.oath); scenarios.push('The Oath');
  data.meta.encounter_decks['The Oath'] = { sets: ['The Oath', 'The Goblins'], copies_normal: 33 }
}
// MEC102 #4–7 and #27–40 follow The Oath. The Goblins (#19–26) are shared.
if (data.caves) {
  if (C.length !== B.dark || data.caves.length !== 18) throw Error('Urutan kartu MEC102 tidak sesuai.');
  C.push(...data.caves); scenarios.push(requiredAt(C, B.dark).scenario!);
  data.meta.encounter_decks[requiredAt(scenarios, 4)] = { sets: [requiredAt(scenarios, 4), 'The Goblins'], copies_normal: 36 }
}
if (data.paths) {
  if (C.length !== M.stalk || data.paths.length !== 11) throw Error('Data kampanye MEC102 tidak lengkap.');
  C.push(...data.paths)
}
// Keep the executable array separate from the full print catalogue. Never
// append preview-only cards here: numeric IDs are part of old saves.
const durinPack = data.catalog?.find(p => p.code === 'MEC103');
if (durinPack && C.length === D.dain) C.push(...cardModules.durinPrints(durinPack));
const lorienPack = data.catalog?.find(p => p.code === 'MEC104');
if (lorienPack && C.length === E.celeborn) C.push(...cardModules.lorienPrints(lorienPack));
const pool132 = engineCore.activePool(C);
const heroIds = pool132.heroes;
const chapterNo = (camp: Campaign, sc: number) => sc - (camp?.mini ? 3 : 0) + 1;
const campaignEnd = (camp: Campaign) => camp?.mini || camp?.full ? 5 : 3;
const campaignLength = (camp: Campaign) => camp?.mini ? 2 : campaignEnd(camp);
const darkChapter = (camp: Campaign, sc: number) => sc >= 3 && campaignEnd(camp) === 5;
const campaignCards = (camp: Campaign) => camp.mini ? [M.oath, M.caves] : camp.full ? [128, 129, 130, M.oath, M.caves] : [128, 129, 130];
function requirePaths(camp: Campaign, sc: number) {
  if (!darkChapter(camp, sc) || camp.log?.length !== chapterNo(camp, sc) - 1 ||
    camp.log.some((row, j) => row.sc !== j + (camp.mini ? 3 : 0)) || camp.mini && camp.full)
    throw Error('Urutan jurnal tidak sesuai. Selesaikan bab sebelumnya dahulu.');
  if (camp.full && (![135, 136].includes(camp.burden!) || !camp.support)) throw Error('Catatan bantuan atau beban inti tidak lengkap.');
}
const withMendor = (camp: Campaign) => !!(camp.reward || camp.legacy || camp.legacyFrom && camp.legacy !== false);
function mendorResponse(players: Order, ask: (c: Unit) => Step<Pass>, drawCard: (p: Seat, n: number) => void): Step { return cardModules.mendorResponse(sharedAPI, S, players, ask, drawCard) }
const campaignCard = (sc: number) => sc === 3 ? M.oath : sc === 4 ? M.caves : 128 + sc;
function prepareCaves() {
  if (S.campaign) requirePaths(S.cfg.camp, S.sc);
  for (const i of [B.chief, B.pillar, B.torch]) S.enc.splice(S.enc.findIndex(by(i)), 1);
  S.cave = { placed: 0, round: 1 }
}
const caveStage = () => S?.sc === 4 ? S.q - B.dark + 1 : 0;
const caveTorch = () => gear().find(by(B.torch));
const caveDark = () => locations().filter(c => trait(c, 'Dark'));
const caveTorchActions = (p?: Seat) => S.sc === 4 && caveDark().length ? gear().filter(c => c.i === B.torch && !c.t && (!S.players || c.ctrl === p)) : [];
const cavePillar = (c: Unit) => c?.i === B.pillar;
const pillarTargets = (p?: Seat) => S.sc === 4 && S.phase === 5 && (!S.players || p === S.first) ? S.stage.filter(c => cavePillar(c) && c.d < 4) : [];
function allows(c: Unit, action: Parameters<typeof engineCore.permits>[1], source: Parameters<typeof engineCore.permits>[2] = 'framework') {
  const vulnerable = S?.q === B.keepers && S.progress >= 8;
  return engineCore.permits(engineCore.restrictions(c, vulnerable), action, source)
}
function attackBlock(e: Unit, player: Seat | null | undefined = e.ctrl) {
  if (!allows(e, 'attack')) return 'Forest Snare';
  if (S.players ? e.b.feint != null && e.b.feint === player : e.b.feint) return e.b.blockSource || 'Feint';
  return S.spears && S.fight.includes(e) ? 'Thicket of Spears' : ''
}
function stopAttack(e: Unit, p: Seat | boolean, id: number) {
  e.b.feint = p;
  if (effects15()) e.b.blockSource = requiredAt(C, id).name
}
const caveChiefSafe = (c: Unit) => c.i === B.chief && !allows(c, 'damage');
const attackArmor = (e:Unit,list:Unit[]) => list.length===1 && list[0]!.i===E.runner && e.type==='Enemy' ? 0 : def(e);
function strikeResult(enemy:Unit,power:number,team:Unit[]) {
  return engineCore.combatTotals(power,attackArmor(enemy,team),!allows(enemy,'combatDamage'))
}
const attackHits = (e:Unit,power:number,list:Unit[]=[]) => strikeResult(e,power,list).hits
const effectiveCost = (e: Unit) => S?.q === B.surprise && S.phase === 4 && e.type === 'Enemy' ? 0 : e.engagement_cost;
const caveStageCap = () => S.sc === 4 && S.stage.some(by(B.mine)) ? Math.max(0, 4 - (S.cave.round === S.round ? S.cave.placed : 0)) : Infinity;
const allowedProgress = (n: number) => takesProgress() ? Math.min(Math.max(0, n), caveStageCap()) : 0;
function countCaveProgress(n: number) {
  if (S.sc !== 4) return;
  if (S.cave.round !== S.round) { S.cave.placed = 0; S.cave.round = S.round }
  S.cave.placed += n
}
function stageProtected(c: Unit) {
  return (c.i === B.stairs || (S.q === B.chasm && c.i === B.pillar)) && S.stage.includes(c)
}
function caveProjection(c: Unit) {
  if (!cavePillar(c)) return life(c) + ' nyawa · ' + def(c) + ' pertahanan';
  return c.d + ' / 4 luka · ' + def(c) + ' pertahanan'
}
function prepareOath() {
  if (S.campaign) requirePaths(S.cfg.camp, S.sc);
  S.stage.push(take(S.enc, S.enc.find(by(O.eaves))));
  S.oathTroop = take(S.enc, S.enc.find(by(O.troop)));
}
function oathMine(p: Seat, list: Unit[]) { return S.players ? list.filter(h => h.ctrl === p) : list }
function oathReturn(e: Unit) {
  if (pull(S.fight, e)) { e.eng = false; if (S.players) e.ctrl = null; S.stage.push(e) }
}
function oathBlocked() {
  if (S.q === O.forest && !S.victory.some(by(O.trail))) return 'Jelajahi Goblin Trail hingga masuk area kemenangan.';
  if (S.q === O.rear && enemies().some(by(O.troop))) return 'Kalahkan Goblin Troop untuk menuntaskan misi.';
  return ''
}
function oathDens() {
  return S.sc === 3 && S.phase === 2 && [...S.enc, ...S.ed].some(c => trait(c, 'Spider')) ? locations().filter(by(O.den)) : []
}
const oathCannotCancel = (i: number, shadow = false) => !engineCore.canCancel(i, shadow && effects15(), S.loc?.i);
// The Goblins encounter set is shared by both adventures. Pre-fix cave
// saves replay their original encounter sequence until a retry.
function sharedGoblins() { return S?.sc === 3 || S?.sc === 4 && !oldCaves.has(S.cfg) }
function statContext(target?: Unit, defenders?: Unit[]) {
  return {
    stage: S?.stage || [], fight: S?.fight || [], team: S?.team || [], caveStage: caveStage(), goblins: sharedGoblins(),
    modern: effects15(), fog: S?.fog || 0, target, defenders
  }
}
function statDetails(c: Unit, stat: import('./src/engine').Stat, target?: Unit, defenders?: Unit[]) { return engineCore.statistic(c, stat, statContext(target, defenders)) }
function troopBonus(c: Unit) { return engineCore.troopBonus(c, statContext()) }
function spiderBonus(c: Unit, defenders: Unit[] = []) { return engineCore.spiderBonus(c, statContext(undefined, defenders)) }
const decks = ['Leadership', 'Tactics', 'Spirit', 'Lore', 'Leadership & Spirit', 'Lore & Tactics'],
  trios = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [0, 1, 6], [11, 9, 4]],
  plans: Record<number, number>[] = [{ 72: 3, 13: 2, 12: 3, 17: 2, 16: 2, 15: 3, 14: 2, 58: 2, 59: 2, 57: 3, 26: 2, 24: 3, 25: 3, 64: 3, 67: 2, 65: 2, 60: 2, 20: 3, 19: 3, 71: 3 },
  { 72: 3, 31: 3, 29: 3, 27: 3, 28: 3, 30: 3, 43: 3, 42: 3, 38: 3, 39: 3, 46: 3, 48: 3, 49: 3, 32: 2, 33: 3, 56: 3, 53: 3 }],
  phases = engineCore.phases,
  types: Record<string, string> = { Hero: 'Pahlawan', Ally: 'Sekutu', Attachment: 'Perlengkapan', Enemy: 'Musuh', Location: 'Lokasi', Event: 'Peristiwa', Quest: 'Misi', Treachery: 'Muslihat', Objective: 'Objektif', 'Objective-Ally': 'Sekutu' };
if (pool132.isHero(D.dain)) {
  decks.push('Dwarves of Durin');
  trios.push([D.dain, D.ori, D.bifur])
}
if (pool132.isHero(E.celeborn)) {
  decks.push('Elves of Lórien');
  trios.push([E.celeborn, E.galadriel, E.haldir])
}
function deckList(d: number) {
  if (d === 7 && trios[7]) return [...cardModules.lorienList];
  if (d === 6 && trios[6]) return [...cardModules.durinList];
  return C.flatMap((c, i) => Array(d < 4 ? i === 72 ? 2 : i < D.dain && c.category === 'player' && c.sphere === decks[d] ? 3 : 0 : requiredAt(plans, d - 4)[i] || 0).fill(i))
}
// Hero IDs index active printings. The game stores the exact deck before shuffling.
const groupIds = (ids: number[]) => [...new Set(ids.map(i => decks.indexOf(requiredAt(C, i).sphere!)))].sort((a, b) => a - b);
function validateHeroes(ids: number[]) {
  if (!Array.isArray(ids) || ids.length !== 3 || !pool132.distinct(ids)) throw Error('Pilih tiga pahlawan berbeda.');
}
function presetFor(ids: number[]) { return trios.findIndex(t => t.every(h => ids.includes(h)) && ids.length === 3) }
const heroSet = (cfg: Pick<Config, 'camp' | 'party'> & { d?: number }) => cfg.camp?.heroes || cfg.party || trios[cfg.d ?? 0];
function listFor(cfg: Config) { return cfg.list || deckList(cfg.d) }
const availableCards = pool132.players;
const directMatch = (ids: number[], i: number) => requiredAt(C, i).sphere === 'Neutral' || ids.includes(E.elrond) && C[i]?.type==='Ally' || ids.some(h => requiredAt(C, h).sphere === requiredAt(C, i).sphere);
function deckStatus(ids: number[], list: number[]) {
  validateHeroes(ids);
  if (!Array.isArray(list) || list.length > availableCards.length * 3) throw Error('Daftar kartu tidak valid.');
  const counts = new Map<string, number>(), stock = new Map<number, number>(), outside = new Set<number>();
  for (let i of list) {
    if (!Number.isInteger(i) || C[i]?.category !== 'player') throw Error('Hanya kartu pemain yang dapat masuk ke dek.');
    let c = requiredAt(C, i), title = engineCore.titleKey(c.name), n = (counts.get(title) || 0) + 1;
    if (n > 3) throw Error('Maksimal 3 salinan ' + c.name + '.');
    const used = (stock.get(i) || 0) + 1;
    if (used > (c.copies ?? 0)) throw Error('Stok cetakan ' + c.name + ' tidak cukup.');
    stock.set(i, used); counts.set(title, n);
    if (!directMatch(ids, i)) outside.add(i);
  }
  let p = presetFor(ids), starter = p >= 0 && p < 4 && list.length === 47 && String([...list].sort()) === String(deckList(p).sort()), ready = starter || list.length >= 50;
  return { ready, starter, outside: [...outside], message: starter ? 'Dek pemula asli · siap' : ready ? 'Siap dimainkan' : 'Kurang ' + (50 - list.length) + ' kartu' }
}
function deckTitle(cfg: Config) {
  if (cfg.d>=6 && cfg.build!=='allies' && cfg.build!=='custom') return decks[cfg.d];
  if (cfg.build === 'custom') return 'Dek sendiri · ' + cfg.list.length + ' kartu';
  if (!cfg.party) return decks[cfg.d];
  let groups = groupIds(heroSet(cfg));
  return groups.length === 1 ? decks[groups[0]!] + (listFor(cfg).length===47?' · Pemula':' · Otomatis') : cfg.build === 'preset' ? decks[cfg.d] : 'Otomatis · ' + groups.length + ' bidang'
}
function verifyDeck(ids: number[], list: number[]) {
  validateHeroes(ids);
  let groups = groupIds(ids), allowed = groups.map(x => decks[x]), counts: Record<string, number> = {};
  if (groups.length === 1 && !ids.some(i=>i>=D.dain)) {
    let base = deckList(groups[0]!);
    if (String([...list].sort()) !== String(base.sort())) throw Error('Susunan dek pemula tidak sesuai.');
  } else if (list.length !== 50) throw Error('Dek campuran harus memuat 50 kartu.');
  for (let id of list) {
    let c = requiredAt(C, id);
    if (!Number.isInteger(id) || c?.category !== 'player' || !(allowed.includes(c.sphere!) || c.sphere === 'Neutral')) throw Error('Kartu tidak cocok dengan bidang hero.');
    counts[c.name] = (counts[c.name] || 0) + 1;
    if (counts[c.name]! > Math.min(c.copies ?? 0, 3)) throw Error('Terlalu banyak salinan ' + c.name);
  }
}
function buildDeck(ids: number[], sc = 0, style = 'auto') {
  validateHeroes(ids);
  let groups = groupIds(ids), preset = presetFor(ids);
  const usesDurin=ids.some(i=>i>=D.dain&&i<E.celeborn), usesElves=ids.some(i=>i>=E.celeborn);
  if (groups.length === 1) {
    const base=deckList(groups[0]!);
    if (!usesDurin&&!usesElves) return base;
    // The 47-card exception only covers the original Core starter trios.
    const extra=usesElves?(ids.includes(E.celeborn)?E.guide:ids.includes(E.galadriel)?E.handmaiden:E.minstrel):ids.includes(D.nori)?D.zigil:ids.includes(D.dain)?D.cram:D.keeper;
    return base.concat(extra,extra,extra)
  }
  if (preset >= 6 && style === 'auto') return deckList(preset);
  if (style === 'preset' && preset >= 0) return deckList(preset);
  // 47 cards split by resource production plus three neutral copies of Gandalf.
  let result = [72, 72, 72], mix = groups.map(g => ids.filter(i => requiredAt(C, i).sphere === decks[g]).length);
  let quotas = mix.map(n => Math.floor(47 * n / 3));
  const leverage = (g: number) => ids.reduce((v, h) => v + (requiredAt(C, h).sphere === decks[g] ? requiredAt(C, h).threat_cost ?? 0 : 0), 0);
  let rank = groups.map((_, j) => j).sort((a, b) => mix[b]! - mix[a]! || leverage(groups[b]!) - leverage(groups[a]!));
  for (let i = 0, missing = 47 - quotas.reduce((a, b) => a + b, 0); i < missing; i++)quotas[rank[i]!]!++;
  let hasDwarf = ids.some(h => requiredAt(C, h).traits.includes('Dwarf'));
  const priority: Record<number, number> = {
    12: 9, 13: 10, 14: 3, 15: 12, 16: 6, 17: 6, 18: 0, 19: 15, 20: 9, 21: 8, 22: 5, 23: 6, 24: 14, 25: 8, 26: 4,
    27: 7, 28: 9, 29: 8, 30: 8, 31: 9, 32: 9, 33: 9, 34: 2, 35: 6, 36: 8, 37: 6, 38: 6, 39: 7, 40: 1, 41: 1,
    42: 10, 43: 12, 44: 8, 45: 3, 46: 9, 47: 4, 48: 15, 49: 8, 51: 7, 52: 2, 53: 10, 54: 5, 55: 7, 56: 6,
    57: 8, 58: 10, 59: 11, 60: 11, 61: 8, 62: 10, 63: 1, 64: 14, 65: 6, 66: 5, 67: 8, 68: 1, 69: 8, 70: 5, 71: 14
  };
  let bump = (id: number, n: number) => priority[id] = (priority[id] ?? 0) + n;
  if (ids.includes(0)) { bump(20, 9); bump(19, 2) }
  if (ids.includes(1)) bump(20, 3);
  if (ids.includes(2)) bump(19, 2);
  if (ids.includes(3)) { bump(54, 12); bump(49, 3) }
  if (hasDwarf) bump(55, 7);
  if (usesElves) {
    for (const i of [E.guide,E.minstrel,E.greenwood,E.handmaiden,E.lembas,E.runes,E.archer]) bump(i,13);
    for (const i of [E.tracker,E.orophin,E.runner,E.lorien,E.tree,E.voices,E.refugee,E.bow]) bump(i,10);
    if(ids.includes(E.haldir)){bump(E.wingfoot,14);bump(E.hands,12)}
    if(ids.includes(E.galadriel)||ids.includes(E.elrond))bump(E.counsel,13)
  }
  if (usesDurin) {
    for (const i of [D.keeper,D.prospector,D.cram,D.king,D.legacy,D.song,D.zigil,D.guard]) bump(i,11);
    for (const i of [D.bombur,D.dori,D.gloin,D.lure,D.belt,D.elder,D.tale,D.idle,D.pipe]) bump(i,8);
    if (ids.includes(D.nori) && groups.includes(0)) {bump(D.kili,12);bump(D.fili,12)}
  }
  if (ids.includes(4)) { bump(53, 7); bump(47, 4) }
  if (ids.includes(5)) bump(53, 3);
  if (ids.includes(6)) { bump(65, 4); bump(67, 4) }
  if (ids.includes(7)) bump(71, 4);
  if (ids.includes(8)) bump(71, 4);
  if (ids.includes(9)) { bump(33, 6); bump(29, -3) }
  if (ids.includes(10)) bump(35, -3);
  if (ids.includes(11)) { bump(31, -3); bump(33, 4) }
  if (sc === 0 || sc === 3 || sc === 4) { bump(39, 3); bump(59, 4); bump(61, 3); bump(17, 2) }
  if (sc === 1) { bump(32, 10); bump(60, 5); bump(48, 6); bump(38, 4) }
  if (sc === 2) { bump(30, 2); bump(64, 4); bump(62, 6); bump(36, 4); bump(46, 4); bump(21, 3) }
  if (ids.reduce((n, i) => n + (requiredAt(C, i).willpower ?? 0), 0) < 5) for (let i of [13, 20, 33, 69, 59, 39, 38]) bump(i, 4);
  for (let j = 0; j < groups.length; j++) {
    let g = groups[j]!, quota = quotas[j]!, supply = mix[j]!;
    let pool = [];
    for (const i of availableCards) {
      if (i >= E.celeborn ? !usesElves || i in oathReprints : i >= D.dain && (!usesDurin || i in oathReprints || i===D.gloin && ids.includes(2))) continue;
      let c = requiredAt(C, i); if (c.sphere !== decks[g] || i === 50 || i === 18 && !hasDwarf || i === 47 && !ids.includes(4)) continue;
      let value = (priority[i] ?? 0) - Math.max(0, (c.cost === 'X' ? 2 : c.cost ?? 0) - supply) * 1.6;
      for (let k = 0; k < Math.min(3,c.copies??0); k++)pool.push({ id: i, type: c.type, value: value + (i === 54 && k === 0 && ids.includes(3) ? 6 : 0) - k * 1.45 - (k === 2 && c.unique ? 3 : 0) });
    }
    pool.sort((a, b) => b.value - a.value || a.id - b.id);
    let all = pool.filter(x => x.type === 'Ally'), others = pool.filter(x => x.type !== 'Ally');
    const desired = Math.round(quota * (style === 'allies' ? .61 : .44));
    const n = Math.min(all.length, desired);
    let chosen = all.slice(0, n).concat(others.slice(0, quota - n));
    result.push(...chosen.map(x => x.id))
  }
  verifyDeck(ids, result);
  return result.sort((a, b) => a - b)
}
function setupRoster(config: Omit<Config, "seats" | "first" | "d"> & { d?: number }) {
  if (config.build === 'custom') {
    let ids = heroSet(config), status = deckStatus(ids, config.list), p = presetFor(ids);
    if (!status.ready) throw Error(status.message);
    return { ...config, d: p >= 0 ? p : requiredAt(groupIds(ids), 0), party: [...ids], list: [...config.list] }
  }
  const ids = heroSet(config); validateHeroes(ids);
  if (config.party) {
    let style = config.build || 'auto', p = presetFor(ids);
    if (style === 'preset' && p < 0) style = 'auto';
    config = { ...config, d: p >= 0 ? p : requiredAt(groupIds(ids), 0), party: [...ids], build: style, list: buildDeck(ids, config.sc, style) };
    verifyDeck(ids, config.list)
  }
  return config
}
let S: GameState;
// Old saves contain option indices, not card IDs. Keep their choice layout
// for the current scenario only. New chapters and retries use the new rules.
const effectSessions = new WeakSet(), effects15 = () => effectSessions.has(S?.cfg);
const priorSessions = new WeakSet(), oldCaves = new WeakSet(), currentTiming = new WeakSet(), batchTiming = new WeakSet();
// The public v1.3 build uses replay schema 14. Schema 13 was the earlier preview.
const batchRules = () => batchTiming.has(S.cfg);
function rulesFor(config: Config) {
  if (effectSessions.has(config)) return 15;
  if (batchTiming.has(config)) return 14;
  if (currentTiming.has(config)) return 13;
  if (priorSessions.has(config)) return undefined;
  return config.sc === 4 && !oldCaves.has(config) ? 12 : 11
}
// Only schedule effects present at the triggering instant. Each resolves fully
// (including nested prompts) before the next player can pick another effect.
const timing13 = () => currentTiming.has(S.cfg);
function* forced13(title: string, pending: Mandatory[], decide: Decide, log: Log): Step {
  yield* engineCore.forced(pending, function*(active) {
    if (active.every(t => t.label === requiredAt(active, 0).label)) return requiredAt(active, 0);
    const k = yield* decide(title, 'Pemain pertama memilih urutan. Semua efek wajib diselesaikan.', active.map((r, i) => opt(r.label, i, null, r.text)));
    return requiredAt(active, k ?? 0)
  }, function*(task) {
    log('Wajib · ' + task.label + ' · ' + task.text, task.id);
    yield* task.run()
  })
}
function combatEnd13(decide: Decide, log: Log, snipe: (e: Unit) => Step, revealCard: () => Step): Step { return cardModules.combatEnd13(sharedAPI, S, decide, log, snipe, revealCard) }
function roundEnd13(decide: Decide, log: Log, raise: Raise, hit: Hit): Step { return cardModules.roundEnd13(sharedAPI, S, decide, log, raise, hit) }
function soloSniper13(e: Unit): Step { return cardModules.soloSniper13(soloAPI, S, e) }
function priorRules() { return priorSessions.has(S.cfg) }
function markSession(config: Config, file?: { rules?: number }) {
  const fresh = !file && !config.lesson && !config.lesson8;
  if (fresh || file?.rules === 15) effectSessions.add(config); else effectSessions.delete(config);
  if (effectSessions.has(config) || file?.rules === 14) batchTiming.add(config); else batchTiming.delete(config);
  if (batchTiming.has(config) || file?.rules === 13) currentTiming.add(config);
  else currentTiming.delete(config);
  if (config.sc === 4 && file && ![12, 13, 14, 15].includes(file.rules!)) oldCaves.add(config);
  else oldCaves.delete(config);
  if (file && ![11, 12, 13, 14, 15].includes(file.rules!)) priorSessions.add(config);
  else priorSessions.delete(config)
}
// A renderer can subscribe for the duration of one user decision. Never store
// transient effects in S, or consume any of the seeded card shuffle sequence.
let sceneListener: ((event: Record<string, unknown>) => void) | null = null;
function cue(kind: string, c?: Print | null, amount = 0) {
  if (sceneListener) sceneListener({ kind, card: publicFace(c), amount })
}
function publicFace(c?: Print | Unit | null) {
  if (!c) return null;
  return { i: 'i' in c ? c.i : C.indexOf(c), u: 'u' in c ? c.u : undefined, printId: c.printId ?? engineCore.printingId(c), name: c.name, type: c.type, seat: 'ctrl' in c ? c.ctrl : undefined, hp: c.hit_points ? ('a' in c ? life(c) : c.hit_points) : null }
}
function clash(attackers:Unit[], target:Unit|undefined, result:ReturnType<typeof engineCore.combatTotals>, guards:Unit[] = []) {
  if (!sceneListener || !target) return;
  const offense = target.type === 'Enemy' || cavePillar(target);
  sceneListener({
    kind: offense ? 'strike' : 'defend', sources: attackers.map(publicFace), guards: guards.map(publicFace),
    card: publicFace(target), power:result.power, armor:result.armor, amount:result.hits, bow:offense && attackers.some(ranged)
  })
}
// Snapshots cover public values only. The action history replays the same explanations on load.
const triggerType = (i: number) => [0, 1, 2, 4, 7, 14, 15, 17, 18, 25, 28, 30, 34, 43, 51, 53, 56, 58, 59, 61, 62, 64, 72, 77, 90, 91, 131, 133].includes(i) ? 'Respons' :
  [5, 3, 8, 32, 86, 94, 103, 115, 134].includes(i) ? 'Berkelanjutan' :
    [74, 81, 82, 87, 95, 96, 98, 100, 104, 108, 109, 114, 116, 117, 135, 137].includes(i) ? 'Wajib' :
      [73, 75, 78, 79, 80, 83, 84, 89, 97, 101, 105, 106, 107, 111, 112, 136].includes(i) ? 'Saat dibuka' :
        [12, 16, 42, 44].includes(i) ? 'Karakter' : C[i]?.type === 'Attachment' ? 'Perlengkapan' : i >= 73 && i <= 130 ? 'Aturan' : 'Aksi';
function viewStats(c: Unit) {
  let z: Record<string, number | string | undefined | null> = {};
  if (S.team.includes(c) || c.type === 'Enemy') {
    if (S.team.includes(c)) { z['Tekad'] = wp(c); if (c.type === 'Hero') z['Bekal'] = c.r }
    z.Serangan = atk(c); z.Pertahanan = def(c); z.Nyawa = Math.max(0, life(c));
    if (c.type !== 'Enemy') { z.Kondisi = c.t ? 'lelah' : 'siap'; z.Misi = c.q ? 'ikut' : 'tidak ikut' }
    if (c.i === 81) z.Token = c.r;
  }
  if (c.type === 'Location') z.Kemajuan = c.p;
  if (c.type === 'Enemy' || c.type === 'Location') z['Ancaman area'] = S.stage.includes(c) ? contribution(c) : 0;
  if (c.type === 'Enemy') z.Serang = attackBlock(c) ? 'dicegah' : 'normal';
  if (objective(c)) z.Penjaga = c.guard?.name || 'bebas';
  if (c.type === 'Hero') { z.Bidang = has(c,E.nenya)?c.sphere+' + Lore':match(c, 'Spirit') && c.sphere !== 'Spirit' ? c.sphere + ' + Spirit' : c.sphere; z.Gondor = trait(c, 'Gondor') ? 'ya' : 'tidak'; z.Tempur = !allows(c,'attack') ? 'dilarang' : 'boleh' }
  return z
}
function publicState() {
  let out = new Map<string | number, { name: string; zone: string; values: Record<string, string | number | null | undefined> }>();
  function record(uid: string | number, name: string, zone: string, values: Record<string, string | number | null | undefined>) { out.set(uid, { name, zone, values }) }
  record('player', 'Pemain', '', { Ancaman: S.threat, 'Kartu tangan': S.hand.length, 'Poin kemenangan': victory(), 'Ancaman tambahan': S.bonus });
  record('quest', requiredAt(C, S.q).name, '', { Tahap: S.q, Kemajuan: S.progress });
  for (const c of board()) {
    record(c.u, c.name, S.team.includes(c) ? 'persekutuan' : S.fight.includes(c) ? 'terlibat' : S.loc === c ? 'lokasi aktif' : 'area ancaman', viewStats(c));
    for (let a of c.a) record(a.u, a.name, c.name, { Kondisi: a.t ? 'lelah' : 'siap' })
  }
  return out
}
function explain(title: string, kind: string, lines: string[], why: string | null = '', id: number | null = null) {
  if (!S.tracing || !lines.length) return;
  S.traces.push({ title, kind, lines, why, id, r: S.round, p: S.phase, batch: S.batch });
}
function traceChanges() {
  if (!S.tracing) return;
  let a = S.previous, b = publicState(); S.previous = b; if (!a) return;
  let info = S.causes.at(-1) || ['Alur permainan', 'Aturan'], lines = [];
  for (let [u, x] of b) {
    let y = a.get(u);
    if (!y) { let attached = !['persekutuan', 'terlibat', 'lokasi aktif', 'area ancaman'].includes(x.zone); lines.push(x.name + (attached ? ' dipasang pada ' : ' masuk · ') + x.zone + (x.zone === 'area ancaman' && x.values['Ancaman area'] != null ? ' · ancaman +' + x.values['Ancaman area'] : '')); continue }
    if (x.zone !== y.zone) lines.push(x.name + ' · ' + y.zone + ' → ' + x.zone);
    if (u === 'quest' && x.name !== y.name) { lines.push(y.name + ' → ' + x.name); continue }
    let changes = [];
    for (let [k, v] of Object.entries(x.values)) {
      let last = y.values[k]; if (last === v || last == null) continue;
      changes.push(k + ' ' + last + ' → ' + v)
    }
    if (changes.length) lines.push(x.name + ' · ' + changes.join(' · '))
  }
  for (let [u, y] of a) if (!b.has(u)) {
    let target = S.hand.some(c => c.u === u) ? 'kembali ke tangan' : S.victory.some(c => c.u === u) ? 'masuk tumpukan kemenangan' : S.prison?.u === u ? 'ditawan' : S.dead.some(c => c.u === u) ? 'gugur' : 'keluar dari meja';
    lines.push(y.name + ' ' + target)
  }
  if (lines.length) explain(info[0], info[1], lines, info[2], info[3])
}
function cause(title: Source, kind?: string, why?: string): Cause {
  if (typeof title === 'number') return [requiredAt(C, title).name, kind || triggerType(title), why || requiredAt(C, title).effect_summary, title];
  return [title, kind || 'Aturan', why || '']
}
function pushCause(...args: Parameters<typeof cause>) { if (S.tracing) { traceChanges(); S.causes.push(cause(...args)) } }
function popCause() { if (S.tracing) { traceChanges(); S.causes.pop() } }
function* caused<T>(source: Source, operation: Step<T>, kind?: string, why?: string): Step<T> {
  pushCause(source, kind, why);
  try { return yield* operation } finally { popCause() }
}
function applyEffect<T>(source: Source, operation: () => T, kind?: string, why?: string) {
  pushCause(source, kind, why); try { return operation() } finally { popCause() }
}
function* ordered(title: string, tasks: Task[]): Step {
  yield* engineCore.responses(tasks.filter(Boolean), {
    order: () => [0], next: () => 0,
    choose: function*(_, valid) {
      const equivalent = timing13() && valid.every(t => t.id === requiredAt(valid, 0).id && t.label === requiredAt(valid, 0).label && t.text === requiredAt(valid, 0).text);
      if (valid.length > 1 && !equivalent) return yield* ask(title, 'Pilih respons yang diselesaikan lebih dulu. Kamu boleh melewati sisanya.', [...valid.map(t => opt(t.label || requiredAt(C, t.id).name, t, null, t.text)), opt('Lewati semua', null)]);
      const task = requiredAt(valid, 0);
      if (!task.confirm || (yield* previewChoice(yes(requiredAt(C, task.id).name, task.text, task.button || 'Gunakan'), task.id === 0 ? { panel: 'fixed', card: heroes().find(by(0)), host: heroes().find(by(0)), cost: 1 } : null))) return task
    },
    run: function*(task) { yield* caused(task.id, task.run(), 'Respons', task.text) }
  })
}
function optional(id: number, text: string, run: Task["run"], extra: Partial<Task> = {}) { return { id, text, confirm: true, run, ...extra } }
function* chooseAmount(c: Unit, n: number): Step {
  if (c.d > 1 && n > 1) n = (yield* ask('Daughter of the Nimrodel', 'Berapa luka ' + c.name + ' yang ingin dipulihkan?', [opt('2 luka', 2), opt('1 luka', 1)])) ?? 1;
  yield* recover(c,n)
}
function* recover(c:Unit,n:number):Step {
  if(!c.d || n<=0)return
  if(S.players) {teamAPI.heal2(c,n);yield* teamAPI.teamElves.healed(c)}
  else {heal(c,n);yield* soloElves.healed(c)}
}
function supportShadow(e: Unit, s: Unit | undefined): Step { return cardModules.supportShadow(soloAPI, e, s) }
function rand() { return engineCore.random(S) }
function shuffle<T>(items: T[]) { return engineCore.shuffle(S, items) }
function card(i: number) { return engineCore.makeCard(S, C, oathReprints, i) as Unit }
// A required move must never insert undefined into another zone.
// pull() is also used for membership checks and toggling selections.
function take(items: Unit[], item: Unit | undefined): Unit {
  const moved = item && pull(items, item)
  if (!moved) throw Error('Kartu tidak ditemukan di zona asal.')
  return moved
}
function pull<T>(items: T[], item: T) { const i = items.indexOf(item); if (i >= 0) return items.splice(i, 1)[0] }
function sum<T>(items: T[], value: (item: T) => number) { return items.reduce((n, c) => n + value(c), 0) }
const by = (i: number) => (c: Unit) => c.i === i,
  heroes = (state = S) => state.team.filter(c => c.type === 'Hero'), allies = () => S.team.filter(c => c.type !== 'Hero'),
  ready = () => S.team.filter(c => !c.t), tired = () => S.team.filter(c => c.t), questers = () => S.team.filter(c => c.q),
  field = () => engineCore.field(S) as Unit[],
  enemies = () => field().filter(c => c.type === 'Enemy'), locations = () => field().filter(c => c.type === 'Location'),
  board = () => S.team.concat(field()), gear = () => board().flatMap(c => c.a), has = (c: Unit, i: number) => c.a.some(by(i)),
  trait = engineCore.hasTrait,
  match = (c: Unit, s: string | null | undefined) => s === 'Neutral' || c.sphere === s || c.b?.belt === s || c.a?.some(a => a.icon === s && M.adapt.includes(a.i)) || (s==='Lore' && has(c,E.nenya)) || (s==='Spirit' && has(c,E.vilya)) || (s === 'Spirit' && c.i === 0 && has(c, 20)),
  matchesCard = (h:Unit,c:Unit) => match(h,c.sphere) || h.i===E.elrond && c.type==='Ally',
  sources = (c:Unit,p:Seat|null=null) => heroes().filter(h => (p===null?!S.players:h.ctrl===p) && matchesCard(h,c)),
  money = (c:Unit,p:Seat|null=null) => sum(sources(c,p),h=>h.r),
  count = (c: Unit, i: number) => c.a.filter(by(i)).length, canEnter = (c: Unit) => !c.unique || pool132.canEnter(c, board()),
  restricted = (c: Unit) => [20, 53, 54, 55, 56, 115, 116, 117, B.torch, E.bow].includes(c.i),
  objective = (c: Unit) => c.i >= 115 && c.i <= 117, permanent = (c: Unit) => [133, 137].includes(c.i),
  hp = (c: Unit) => statDetails(c, 'hit_points').value, life = (c: Unit) => hp(c) - c.d,
  wp = (c: Unit) => statDetails(c, 'willpower').value,
  atk = (c: Unit, e?: Unit, defenders?: Unit[]) => statDetails(c, 'attack', e, defenders).value,
  def = (c: Unit) => statDetails(c, 'defense').value,
  risk = (c: Unit) => statDetails(c, 'threat').value,
  contribution = (c: Unit) => c.b.zero ? 0 : risk(c),
  danger = () => sum(S.stage, contribution) + S.bonus, will = () => questScore().force,
  victory = (state = S) => sum(state.victory, c => c.victory_points || 0),
  score = () => S.threat + sum(S.dead, c => c.threat_cost ?? 0) + sum(heroes(), c => c.d) + 10 * (S.round - 1) - victory(),
  goal = () => S.q === B.surprise ? 4 * enemies().length : S.q === B.chasm ? 0 : requiredAt(C, S.q).quest_points ?? 0, held = () => gear().filter(objective).length;
function modify(c: Unit, key: string, n: number, i: number) { engineCore.addPhaseModifier(c, key, n, requiredAt(C, i).name, effects15() ? (i >= 73 && i < D.dain ? 'encounter' : 'player') : undefined) }
function fogEffect() {
  const locations = S.stage.filter(x => x.type === 'Location');
  if (effects15()) S.fog = (S.fog || 0) + 1;
  else for (const l of locations) modify(l, 'r', 1, 107);
  return locations.length
}
function expireBonuses(duration: 'phase' | 'round') {
  engineCore.expire(board().concat(gear()), duration);
  if (duration === 'phase') delete S.fog
}
function note(msg: string) { S.log.push({ msg, r: S.round, p: S.phase }) }
function fx(kind: string, c: Unit | null, n?: number, target?: Unit) {
  if (kind === 'draw') cue('draw'); else if (['play', 'heal', 'shadow', 'progress', 'reveal'].includes(kind)) cue(kind, c, n);
  else if (kind === 'hurt') cue(n ? 'hurt' : 'engage', c, n);
  else if (kind === 'quest') cue('quest', requiredAt(C, S.q));
  S.fx.push({ kind, u: c?.u, c, n, target: target?.u })
}
function finish(win: boolean, msg: string) { traceChanges(); S.end = { win, msg }; note(msg); throw S.end }
function threat(n: number, why?: string) { const old = S.threat; S.threat = Math.max(0, S.threat + n); roundEvent12('threat', {}, S.threat - old, why); if (n) { note('Ancaman ' + (n > 0 ? '+' : '') + n + ' → ' + S.threat); fx('threat', null, n) } if (S.threat >= 50) finish(false, 'Ancaman mencapai 50.') }
function change(c: Unit, n: number) { c.r += n; fx('gold', c, n) }
function untap(c: Unit) { c.t = false; fx('ready', c) }
function heal(c: Unit, n: number) { let k = Math.min(n, c.d); if (k) { c.d -= k; roundEvent12('heal', c, k); traceChanges(); if (c.i === 3) explain('Gimli', 'Berkelanjutan', ['Serangan ' + (atk(c) + k) + ' → ' + atk(c) + ' setelah ' + k + ' luka pulih.'], requiredAt(C, 3).effect_summary, 3); fx('heal', c, k); note(c.name + ' pulih ' + k + ' nyawa.') } }
function draw(n: number) {
  const result = engineCore.drawOutcome(n, S.loc?.i, S.iron.length);
  if (result === 'none') return;
  if (result === 'blocked') { explain(requiredAt(C, 86).name, 'Berkelanjutan', ['Tarikan ' + n + ' kartu diblokir.'], requiredAt(C, 86).effect_summary, 86); note('Enchanted Stream menghalangi penarikan kartu.'); return }
  if (result === 'discard') {
    const a = S.iron.pop()!, modern = effects15();
    if (modern) clean(a);
    S.ed.push(a);
    const text = 'Iron Shackles dibuang sebagai pengganti tarikan ' + n + ' kartu.';
    explain(requiredAt(C, 112).name, modern ? 'Pengganti' : 'Wajib', [modern ? text : 'Tarikan ' + n + ' kartu dibatalkan. Belenggu dibuang.'], requiredAt(C, 112).effect_summary, 112);
    note(modern ? text : 'Iron Shackles membatalkan tarikan ' + n + ' kartu.'); return
  }
  while (n-- && S.deck.length) {
    let c = S.deck.shift()!; S.hand.push(c); fx('draw', c); note('Menarik ' + c.name + '.')
  }
}
const opt = engineCore.option;
function pickCards(list: Unit[], sub?: Describe) { return list.map(c => opt(c.name, c, c, sub?.(c))) }
// Preview metadata is local to a pending prompt. Never serialize it or
// advance a second copy of the encounter deck just to inspect a move.
const combatPrompts = new WeakMap<object, Preview>(), planPrompts = new WeakMap<object, Preview>();
// Printed metadata only. Creating an actual card would consume a game ID.
const printedGear = (i: number) => ({ ...requiredAt(C, i), i });
function* previewChoice<T>(task: Step<T>, context: Preview | null | undefined): Step<T> {
  if (!context) return yield* task;
  let result = task.next();
  while (!result.done) {
    (context.panel ? planPrompts : combatPrompts).set(result.value, context);
    const index = yield result.value;
    result = task.next(index)
  }
  return result.value
}
// Both resolution and previews read the same board. Only pending choices
// project exhaustion. Already committed characters keep their current state.
function questScore(picked:Unit[] = []) {
  const team=[...new Set([...questers(),...picked])]
  const exhausted=picked.filter(h=>!questReady(h))
  return {team,exhausted,...engineCore.questBalance(statContext(),team,exhausted,danger())}
}
function questForecast(picked:Unit[],choosing:boolean) {
  const score=questScore(picked)
  const players:(Seat|null)[]=S.players?teamAPI.order():[null]
  const reveal=choosing?questReveals(players.length):0
  const defenders=S.team.filter(h=>able(h)&&!score.exhausted.includes(h))
  const loc=locationShare(S.loc,score.delta),stage=allowedProgress(score.delta-loc)
  const threats=players.map(p=>{
    const before=p===null?S.threat:teamAPI.seat(p).threat
    return {p,before,after:before+score.raise}
  })
  return {...score,choosing,picked,defenders,loc,stage,reveal,threats}
}
function strikeForecast(team:Unit[],enemy:Unit) {
  const {power,values}=engineCore.strikeStrength(statContext(enemy),team,true)
  return {...strikeResult(enemy,power,team),values}
}
function attackEstimate(enemy:Unit,p:Seat|null) {
  const team=p===null?ready().filter(h=>able(h)&&(!S.stage.includes(enemy)||cavePillar(enemy)||h.i===8)):teamAPI.fighters(p,enemy)
  let all=strikeForecast(team,enemy)
  if(team.length>1 && team.some(by(D.dain))){
    const without=strikeForecast(team.filter(h=>h.i!==D.dain),enemy)
    if(without.hits>all.hits)all=without
  }
  const runner=team.find(by(E.runner))
  if(runner && enemy.type==='Enemy'){
    const solo=strikeForecast([runner],enemy)
    if(solo.hits>=all.hits)return {...solo,alone:true}
  }
  return {...all,alone:false}
}
const projectedStrike = (team:Unit[],enemy:Unit) => strikeForecast(team,enemy).power
const strikePower = (team:Unit[],enemy:Unit,bonus=0) => engineCore.strikeStrength(statContext(enemy),team,false,bonus).power
const netHits = engineCore.netHits

function defenseResult(enemy:Unit,defs:Unit[],ctx?:AttackContext) {
  const members=ctx?defs.filter(h=>S.team.includes(h)):defs
  return {members,...engineCore.defenseTotals(statContext(),enemy,members,ctx)}
}
function defensePreview(enemy:Unit,score:ReturnType<typeof defenseResult>,kind='revealed') {
  const {power,armor,members,values}=score
  return {kind,enemy,power,armor,members,values}
}

type CombatView = {kind:string;enemy:Unit;seat?:Seat;members?:Unit[];power?:number;armor?:number;values?:number[]}
function combatForecast(context:CombatView,selected:Unit[],member:Unit|null,remove=false) {
  const {enemy,kind,seat}=context
  const attack=['attack','quick','ranged'].includes(kind)
  const settled=kind==='damage'||kind==='revealed'
  const team=[...(context.members||[]),...selected.filter(c=>!remove||c!==member)]
  if(member&&!remove&&!settled&&!team.includes(member))team.push(member)
  const score=attack?strikeForecast(team,enemy):settled?
    {...engineCore.combatTotals(context.power!,context.armor!),values:context.values??team.map(def)}:
    defenseResult(enemy,team)
  const target=attack?enemy:kind==='damage'?member:team.length===1?team[0]:null
  const hp=target?engineCore.woundResult(score.hits,life(target)):null
  const hidden=!attack&&!settled&&enemy.sh.length>0
  const excess=!attack&&enemy.i===93?hp?.overkill??0:0
  const lost=!attack&&enemy.i===B.troll?Math.min(S.progress,hp?.overkill??0):0
  return {...score,kind,enemy,seat,attack,team,member,settled,hidden,target,
    before:hp?.before??null,after:hp?.after??null,excess,lost}
}
function* decision<T>(prompt: import('./src/engine').SoloDecision<T> | import('./src/engine').TeamDecision<T>): Step<T> {
  const k = yield prompt;
  return engineCore.answer(prompt, k)
}
function* ask<T>(title: string, desc: string, opts: Choice<T>[], mode = 'list', extra = {}): Step<T | null> {
  if (!opts.length) return null;
  traceChanges();
  const value = yield* decision({ title, desc, opts, mode, ...extra });
  if (S.tracing) S.batch++;
  return value
}
function pick(title: string, desc: string, list: Unit[], pass?: false, sub?: Describe): Step<Unit>
function pick(title: string, desc: string, list: Unit[], pass: boolean, sub?: Describe): Step<Unit | null>
function* pick(title: string, desc: string, list: Unit[], skip = false, sub?: Describe): Step<Unit | null> {
  if (!list.length) return null;
  return yield* ask(title, desc, [...pickCards(list, sub), ...(skip ? [opt('Lewati', null)] : [])], 'target')
}
function* yes(title: string, desc: string, btn = 'Gunakan'): Step<boolean> { return (yield* ask(title, desc, [opt(btn, true), opt('Lewati', false)])) === true }
function* pay(...v: Parameters<typeof do_pay>): Step { const [c, k] = v; return yield* caused(c.i, do_pay(...v), 'Biaya', 'Bayar ' + (k ?? c.cost) + ' bekal dari pahlawan yang memiliki ikon sesuai.') }
// One read-only quote for legality, hints, UI and both payment paths.
// Null seat means a solo game. The controller of the target never pays.
function cardPayment(c:Unit,p:Seat|null=null,chosen?:number|'X',free=false) {
  const solo=p===null
  const printed=c.cost??0
  const durin=solo?soloDurin:teamAPI.teamDurin
  const elves=solo?soloElves:teamAPI.teamElves
  const offer=!free && chosen===undefined ? durin.guardOffer(p??0,c) : null
  const discounted=!free && elves.discounted(c)
  const cost=free?0:chosen??offer?.reduced??(c.i===D.cache?1:
    discounted && typeof printed==='number' && printed>1 ? printed-1 : printed)
  const variable=cost==='X'
  // Stand and Fight pays the printed cost of its target, not a Silvan play cost.
  const allies=variable && c.i===65 ? cardModules.standAllies(solo?S.bin:teamAPI.allBins(),canEnter) : null
  const noTarget=allies!==null ? !allies.length : variable && c.i===40 &&
    cardModules.recipients(solo?soloAPI:teamAPI,S,c.i)?.length===0
  const minimum=variable ? allies?.length ? Math.min(...allies.map(k=>Number(k.cost))) : 1 : cost
  const budget=engineCore.budget(sources(c,p),minimum,solo,c.i===50,free)
  return {...budget,enough:budget.enough&&!noTarget,canChoose:budget.canChoose&&!variable,
    card:c,cost,printed,variable,noTarget,offer,discounted,payer:p}
}
function paymentProjection(c:Unit,p:Seat|null=null,chosen?:number|'X',first:Unit|null=null,free=false) {
  const q=cardPayment(c,p,chosen,free)
  return {...q,...engineCore.allocation(q,first)}
}
function paymentLabel(q:ReturnType<typeof cardPayment>) {
  const {offer,available,cost}=q
  if(offer)return offer.reduced+' bekal + buang '+offer.discard+' kartu'+(available>=offer.normal?' atau '+offer.normal+' bekal':'')
  return cost+' bekal'
}
// Once a target and X have been selected, only the Guard's optional cost
// can change the price. Discard responses can change the pool before paying.
function* settlePlay(c:Unit,p:Seat|null,chosen:number|undefined,free:boolean):Step<number> {
  const q=cardPayment(c,p,chosen,free)
  if(!q.enough || q.cost==='X')throw Error('Pembayaran belum tersedia.')
  const durin=p===null?soloDurin:teamAPI.teamDurin
  const n=q.offer ? yield* durin.payGuard(p??0,c,q.offer,q.available) : q.cost
  if(!free){
    if(p===null)yield* pay(c,n)
    else yield* teamAPI.pay2(p,c,n)
  }
  if(q.discounted)(p===null?soloElves:teamAPI.teamElves).consumeDiscount(c)
  return n
}
const questReveals = (players: number) => S.q === 124 ? 0 : players + Number(S.q === 123 || S.q === B.chasm);
const locationShare = (loc: Unit | null, n: number) => loc && !stageProtected(loc) ? Math.min(Math.max(0, n), Math.max(0, (loc.quest_points ?? 0) - loc.p)) : 0;
const takesProgress = () => S.q !== 120 && S.q !== 124 && S.q !== B.chasm && !S.cave?.lost;
function* do_pay(c: Unit, n?: number): Step {
  const {pool,plan,canChoose,enough,cost}=paymentProjection(c,null,n)
  if (!enough || cost==='X') throw Error('Bekal tidak mencukupi.')
  n=cost
  if (n === 0) return;
  if (c.i === 50) { pool.forEach((h, i) => change(h, -plan[i]!)); return }
  if (canChoose) {
    let o = yield* previewChoice(ask('Bayar ' + n + ' bekal', c.name + ' · ' + c.sphere + (pool.some(by(0)) ? '. Bekal Aragorn dipakai terakhir.' : '. Pilih sumber pembayaran.'), [opt('Bayar otomatis', 0), opt('Atur sendiri', 1)], 'pay', { pool, plan }), { panel: 'pay', card: c, pool, cost: n, payer: null });
    if (o) {
      plan.fill(0); for (let j = 0; j < n; j++) {
        let a = engineCore.manualPayment(pool,n-j,plan).available.map(r=>r.h); let h = a.length === 1 ? a[0]! : yield* previewChoice(pick('Pilih sumber bekal', 'Sisa biaya ' + (n - j) + ' untuk ' + c.name + '.', a, false, h => 'Tersedia ' + (h.r - plan[pool.indexOf(h)]!)), { panel: 'manual', card: c, pool, remaining: n - j, reserved: [...plan] }); plan[pool.indexOf(h)]!++
      }
    }
  }
  pool.forEach((h, i) => { if (plan[i]) change(h, -plan[i]!) })
}
function* response(i: number, desc: string): Step<boolean> {
  let c = S.hand.find(by(i)); if (!c || !payable(c)) return false;
  if (!(yield* previewChoice(yes(c.name, desc, 'Gunakan · ' + cardPayment(c).cost), { panel: 'response', card: c }))) return false;
  yield* pay(c); applyEffect(i, () => { pull(S.hand, c); S.bin.push(c); note('Respons ' + c.name); fx('play', c) }, 'Respons', desc); return true
}
function attachmentForm(c: Unit) {
  if (effects15() && ([79, 112, B.eyes].includes(c.i) || objective(c))) engineCore.asAttachment(c);
  return c
}
function clean(c: Unit) {
  delete c.song; delete c.transfer; delete c.entered; delete c.guideRound; delete c.celeborn; delete c.usedRound;
  if (c.i === M.guilt || effects15() && c.type === 'Attachment' && C[c.i]?.type !== 'Attachment') engineCore.restorePrinted(c, requiredAt(C, c.i));
  Object.assign(c, { t: false, d: 0, p: 0, q: false, r: 0, rush: 0, b: {}, temp: false, support: 0, boost: false, sh: [], eng: false, done: false, hit: false, used: false, guard: null })
}
function* detach(...v: Parameters<typeof do_detach>): Step { const [c] = v; return yield* caused(c.i, do_detach(...v), 'Dilepas', 'Bonus dan batasan perlengkapan ini berakhir.') }
function* do_detach(a: Unit): Step {
  if (permanent(a)) return;
  if (S.iron.includes(a)) { if (effects15()) clean(a); S.ed.push(take(S.iron, a)); note(a.name + ' dilepas dari dek.'); return }
  let parent = board().find(c => c.a.includes(a)); if (!parent) return;
  pull(parent.a, a); clean(a); note(a.name + ' dilepas dari ' + parent.name + '.');
  if (objective(a)) S.stage.push(a); else if ([79, B.torch, B.eyes, M.guilt].includes(a.i)) S.ed.push(a); else if (!permanent(a)) S.bin.push(a);
  if (life(parent) <= 0 && S.team.includes(parent)) yield* leave(parent)
}
function* attach(...v: Parameters<typeof do_attach>): Step { const [, k] = v; return yield* caused(k.i, do_attach(...v), 'Terpasang', undefined) }
function* do_attach(c: Unit, a: Unit): Step {
  c.a.push(attachmentForm(a)); note(c.name + ' mendapat ' + a.name + '.'); fx('ready', c);
  if (c.a.filter(restricted).length > 2) yield* detach(yield* previewChoice(pick('Batas perlengkapan', 'Pilih satu kartu Restricted untuk dilepas. Maksimal dua per karakter.', c.a.filter(restricted)), { panel: 'drop', host: c, card: a }))
}
function* leave(c: Unit, how = 'dead', batch = false): Step {
  if (!S.team.includes(c)) return;
  let hero = c.type === 'Hero', dead = how === 'dead', troll = dead && S.trollHit === c;
  if (dead) roundEvent12('lost', c, 1);
  note(c.name + (dead ? ' gugur.' : ' meninggalkan permainan.'));
  if (!batch && c.i === 131 && S.sc < 2) finish(false, 'Mendor meninggalkan permainan.');
  if (dead && !batch) for (const a of gear().filter(by(137))) applyEffect(137, () => threat(1, a.name));
  while (c.a.length) { let a = c.a.pop()!; clean(a); if (objective(a)) S.stage.push(a); else if ([79, B.torch, B.eyes, M.guilt].includes(a.i)) S.ed.push(a); else if (!permanent(a)) S.bin.push(a) }
  pull(S.team, c); clean(c);
  if (hero) { S.dead.push(c); if (!batch && !heroes().length) finish(false, 'Tidak ada pahlawan yang tersisa.') }
  else if (c.i !== 131) {
    if (how === 'return') S.hand.push(c); else if (how === 'shuffle') { S.deck.push(c); shuffle(S.deck) } else S.bin.push(c)
  }
  if (batch) return;
  yield* soloElves.left(0,c);
  yield* cardModules.soloLeaveEffects(soloAPI, S, c, troll, dead, hero);
}
function clearShadows(c: Unit) { S.ed.push(...c.sh); c.sh = [] }
function valorAvailable() { return (priorRules() ? gear().filter(by(133)).length : (S.valorGiven || 0)) < (requiredAt(C, 133).copies ?? 0) }
function takeValor() { if (priorRules()) return card(133); S.valorGiven = (S.valorGiven || 0) + 1; return card(133) }
function fateHint(camp: Campaign) {
  if (priorRules()) return '';
  const h = heroes().find(by(camp?.prison ?? -1));
  return h ? ' ' + h.name + ' akan ditawan. Perlengkapan pada dirinya tidak aktif sampai ia bebas.' : ''
}
function discardEncounter(c: Unit) {
  const destination = engineCore.outcome('discard', c.i === 102 ? ['top'] : c.i === 104 ? ['shuffle'] : []);
  if (destination === 'top') S.enc.unshift(c);
  else if (destination === 'shuffle') { S.enc.push(c); shuffle(S.enc) }
  else S.ed.push(c)
}
function* removeField(c: Unit, batch = false): Step {
  let active = S.loc === c; clearShadows(c);
  for (let a of [...c.a]) yield* detach(a);
  if (active) { cue('explore', c); S.loc = null } pull(S.stage, c); pull(S.fight, c); for (let o of S.stage) if (o.guard === c) o.guard = null;
  let backing = c.backing!; clean(c);
  if (c.victory_points) S.victory.push(c);
  else if (c.i === 138) (backing.i === 112 ? S.ed : S.bin).push(backing);
  else discardEncounter(c);
  yield* cardModules.soloExploredEffects(soloAPI, S, c);
  if (!batch) yield* soloValor14(c)
}
function soloValor14(c: Unit): Step { return cardModules.soloValor14(soloAPI, S, c) }
function* damage(c: Unit, n: number, source = ''): Step<boolean> {
  if (c && caveChiefSafe(c)) { note('Goblin Chieftain tidak bisa dilukai sampai tahap IV mencapai 8 kemajuan.'); return false }
  if (!c || n <= 0 || !board().includes(c) && !(c.i === 92 && c === S.attacking)) return false;
  const recipient=yield* soloDurin.redirect(c,n);
  if(recipient!==c) { yield* damage(recipient,n,source);return false }
  markSoloWound(c, n, source);
  if (cavePillar(c)) return false; // Valor can wound the pillar, but only exploration removes it.
  if (life(c) <= 0) {
    if (S.team.includes(c)) yield* leave(c);
    else { note(c.name + ' dikalahkan.'); yield* removeField(c); if (c.i === 75 && S.q === 120) finish(true, 'Ungoliant’s Spawn telah dikalahkan.'); yield* check() }
    return true
  }
  yield* cardModules.soloSurviveDamage(soloAPI, c, n);
  return false
}
// A pile is stored bottom first. Keep the old top-to-bottom order as the
// one-click default; choosing a card places it on top of the unchosen ones.
function* orderPile14(pile: Unit[], from: number, p: Seat, decide: SeatDecide, what: string): Step {
  const left = pile.slice(from).reverse(), top = [];
  while (left.length > 1 && left.some(c => c.i !== left[0]!.i)) {
    const opts = [opt('Pertahankan urutan', null, null, left.map(c => c.name).join(' → ')),
    ...left.map((c, i) => opt(c.name, i))];
    const k: number | null = yield* decide(p, 'Urutan buangan', what + ' · Pilih kartu ' + (top.length ? 'berikutnya' : 'teratas') + '. Urutan ditampilkan dari atas ke bawah.', opts);
    if (k == null) break;
    top.push(left.splice(k, 1)[0]!)
  }
  if (top.length) pile.splice(from, pile.length - from, ...top.concat(left).reverse())
}
const soloDecide14: SeatDecide = (_, title: string, desc: string, opts) => ask(title, desc, opts);
function* discardShadows14(list: Unit[], p: Seat, decide: SeatDecide): Step {
  const start = S.ed.length;
  for (const e of list) clearShadows(e);
  yield* orderPile14(S.ed, start, p, decide, 'Bayangan pertemuan')
}
// Never put the identity or text of a facedown card in the decision or log.
function* shadowSeries14(e: Unit, valid: () => boolean, decide: Decide, resolve: (s: Unit) => Step): Step {
  const seen = new Set<Unit>();
  while (valid()) {
    const choices = e.sh.filter(c => !seen.has(c));
    if (!choices.length) break;
    const k = choices.length === 1 ? 0 : yield* decide('Urutan bayangan', 'Pemain pertama memilih satu kartu tertutup untuk dibuka. Setiap efek selesai sebelum kartu berikutnya.', choices.map((_, j) => opt('Bayangan ' + (j + 1), j, null, j ? '' : 'Dibagikan lebih dulu')));
    const s = requiredAt(choices, k ?? 0); seen.add(s); yield* resolve(s)
  }
}
// Each call represents one effect. Freeze eligible targets, mark every wound,
// then remove the defeated cards before checking the quest or offering responses.
function* simultaneous14(list: Unit[], n: number, source: string, ops: DamageOps): Step {
  const targets = [...new Set(list)].filter(c => board().includes(c));
  if (!n || !targets.length) return;
  const group = S.players || [S], dead = [], losses = [], scars = group.map(() => 0);
  const bins = group.map(s => s.bin.length), enc = S.ed.length;
  for (const h of heroes()) scars[h.ctrl ?? 0]! += count(h, 137);
  ops.log(source + ' · ' + n + ' luka serentak pada ' + targets.length + ' sasaran.');
  const assignments = new Map<Unit,number>();
  for(const h of targets) {
    const x=yield* (S.players ? teamAPI.teamDurin : soloDurin).redirect(h,n);
    assignments.set(x,(assignments.get(x)||0)+n)
  }
  for (const [c,amount] of assignments) {
    if (caveChiefSafe(c)) { ops.log(c.name + ' tidak bisa dilukai.'); continue }
    ops.wound(c, amount, source);
    if (!cavePillar(c) && life(c) <= 0) dead.push(c)
  }
  const fallen = dead.filter(c => S.team.includes(c)), defeated = dead.filter(c => !S.team.includes(c));
  for (const c of fallen) {
    const p = c.ctrl ?? 0;
    losses.push({ p, c, hero: c.type === 'Hero' });
    yield* ops.leave(c)
  }
  for (const c of defeated) yield* ops.remove(c);
  if (fallen.some(by(131)) && S.sc < 2) ops.end(false, 'Mendor meninggalkan permainan.');
  ops.eliminate();
  for(const {p,c} of losses) yield* (S.players?teamAPI.teamElves:soloElves).left(p,c);
  for (const p of ops.order()) {
    const total = scars[p]! * losses.filter(x => x.p === p).length;
    if (total) ops.raise(p, total, 'Scarred')
  }
  for (const p of ops.order()) yield* orderPile14(group[p]!.bin, bins[p]!, p, ops.decide, 'Kartu pemain');
  yield* orderPile14(S.ed, enc, requiredAt(ops.order(), 0), ops.decide, 'Kartu pertemuan');
  if (defeated.length) {
    if (S.q === 120 && defeated.some(by(75))) ops.end(true, 'Ungoliant’s Spawn dikalahkan.');
    yield* ops.advance();
    if (S.campaign && S.sc === 1) for (const c of defeated.filter(by(93))) yield* ops.valor(c)
  }
  const gloin = [...assignments.keys()].find(c => c.i === 2 && S.team.includes(c));
  if (losses.length || gloin) yield* ops.responses(losses, gloin, n)
}
function markSoloWound(c: Unit, n: number, source: string) {
  c.d += n; noteRoundDamage12(c, n, source); traceChanges();
  if (c.i === 3 && life(c) > 0) explain('Gimli', 'Berkelanjutan', ['Serangan ' + (atk(c) - n) + ' → ' + atk(c) + ' karena ' + n + ' luka baru.'], requiredAt(C, 3).effect_summary, 3);
  fx('hurt', c, n); note(c.name + ' menerima ' + n + ' luka.')
}
function responsesSolo14(losses: Loss[], gloin: Unit | undefined, n: number): Step { return cardModules.responsesSolo14(soloAPI, S, losses, gloin, n) }
function* splash(list: Unit[], n: number, source = 'Efek kartu'): Step {
  if (!batchRules() || list.length < 2) { for (const c of list) yield* damage(c, n, batchRules() ? source : ''); return }
  yield* simultaneous14(list, n, source, {
    log: note, wound: markSoloWound, leave: c => leave(c, 'dead', true), remove: c => removeField(c, true), end: finish,
    eliminate: () => { if (!heroes().length) finish(false, 'Tidak ada pahlawan yang tersisa.') },
    order: () => [0], raise: (_, v, t) => threat(v, t), decide: soloDecide14, advance: check, valor: soloValor14, responses: responsesSolo14
  })
}
function* progress(n: number, l: Unit | null = null): Step {
  if (n <= 0) return;
  let exploredTrail = false;
  if (l || S.loc) {
    let c = (l || S.loc)!, k = locationShare(c, n); c.p += k; roundEvent12('loc', c, k); n -= k; fx('gold', c, k); note(c.name + ' +' + k + ' kemajuan.');
    if (c.p >= (c.quest_points ?? 0)) {
      note(c.name + ' selesai dijelajahi.'); yield* removeField(c);
      if (S.sc === 4) {
        const crossing = S.q === B.chasm && cavePillar(c)
        yield* soloCave.explored(c)
        if (crossing) return
      }
      exploredTrail = c.i === O.trail
    }
    if (l && !exploredTrail) return
  }
  if (!l && n && S.sc === 4) {
    const allowed = allowedProgress(n);
    if (n > allowed) note(S.cave.lost ? 'Lost in the Dark · kemajuan misi dicegah.' : S.q === B.chasm ? 'The Chasm · selesaikan Cracked Pillar.' : 'Collapsed Mine · maksimal 4 kemajuan misi per ronde.');
    n = allowed; countCaveProgress(n)
  }
  if (!l && n && takesProgress()) {
    S.progress += n; roundEvent12('quest', { i: S.q }, n); fx('progress', null, n); note(requiredAt(C, S.q).name + ' +' + n + ' kemajuan.');
    if (S.q === 126 && S.prison && (yield* yes('Bebaskan tawanan', S.prison.name + ' akan menerima 1 luka. Nazgûl akan muncul.', 'Bebaskan'))) {
      let h = S.prison; pushCause(126, 'Penyelamatan'); S.prison = null; S.team.push(h); yield* damage(h, 1); popCause(); applyEffect(109, () => S.stage.push(card(109))); note('Nazgûl memasuki area ancaman.')
    }
    yield* check()
  }
  if (exploredTrail) yield* soloOath.trail()
}
function* check(...v: Parameters<typeof do_check>): Step { return yield* caused('Tahap misi', do_check(...v), 'Misi', 'Jika syarat tahap terpenuhi, lanjutkan ke tahap baru. Kelebihan kemajuan tidak ikut pindah.') }
function do_check(): Step { return cardModules.do_check(soloAPI, S) }
function* exhaust(n: number, why: string): Step {
  while (n-- && ready().length) { let c = yield* pick(why, 'Pilih karakter untuk dilelahkan' + (n ? ' (tersisa ' + (n + 1) + ')' : '') + '.', ready()); c.t = true; note(c.name + ' lelah.') }
}
function* engage(...v: Parameters<typeof do_engage>): Step { const [c] = v; return yield* caused(c.i, do_engage(...v), 'Pertemuan', 'Musuh keluar dari area ancaman dan menghadapi pemain. ' + c.effect_summary) }
function do_engage(e: Unit): Step { recordEngagement(0); return cardModules.do_engage(soloAPI, S, e) }
function recordEngagement(p:Seat) {
  if(S.prison?.i===E.haldir || S.team.some(h=>h.i===E.haldir && (h.ctrl??0)===p)) (S.players?.[p]??S).engagedRound=S.round
}
function orc() {
  if (S.deck.length) { let g = card(138); g.backing = S.deck.shift()!; S.fight.push(g); recordEngagement(0); g.eng = true; note('Orc Guard menghadangmu.') }
}
function recycle() { if (!S.enc.length && S.phase === 2 && S.ed.length) { S.enc = shuffle(S.ed.splice(0)); note('Dek pertemuan dikocok kembali.') } }
function* reveal(obj: Unit | null = null): Step {
  recycle(); let c = S.enc.shift(); if (!c) return;
  return yield* caused(c.i, revealed(c, obj), 'Saat dibuka')
}
function* revealed(c: Unit, obj: Unit | null): Step {
  let i = c.i; note('Terungkap · ' + c.name); fx('reveal', c); soloElves.reveal(c);
  if (objective(c)) { S.stage.push(c); if (obj) yield* reveal(obj); yield* reveal(c); return }
  let treach = c.type === 'Treachery', surge = [92, 104, 113, 136, O.runners, M.shiny, M.guilt].includes(i);
  if (S.sc === 4) soloCave.tunnels(c);
  if (!treach) {
    S.stage.push(c); if (obj) obj.guard = c;
    if (c.type === 'Enemy' && questers().some(by(5)) && (yield* caused(5, damage(c, 1)))) return
  }
  if (i === 110 || i === 113 || i === O.eyes || i === M.shiny) applyEffect(i, () => threat(1, requiredAt(C, i).name + ' · Doomed'), 'Doomed', 'Kata kunci Doomed 1 menaikkan ancaman pemain sebanyak 1.');
  let cancel = false;
  if (!oathCannotCancel(i) && (treach || soloCards.reveal.has(i))) {
    const el = treach ? ready().find(by(7)) : undefined;
    const result = yield* engineCore.cancelWindow([0],
      () => response(64, 'Batalkan efek ' + c.name + '. ' + c.effect_summary),
      function*() { return !!el && (yield* yes('Eleanor', c.name + ' · ' + c.effect_summary + ' Batalkan dan buka pengganti?', 'Batalkan efek')) });
    if (result === 'replace') {
      applyEffect(7, () => el!.t = true); S.ed.push(c);
      explain('Eleanor', 'Respons', [c.name + ' dibatalkan dan diganti.'], requiredAt(C, 7).effect_summary, 7);
      if (surge && !priorRules()) { explain(c.name, 'Surge', ['Buka satu kartu tambahan sebelum pengganti Eleanor.']); yield* reveal() }
      yield* reveal(obj); return
    }
    cancel = result === 'cancel'
  }
  if (cancel) explain('A Test of Will', 'Respons', ['Efek saat ' + c.name + ' dibuka dibatalkan. Kata kunci tetap berlaku.'], requiredAt(C, 64).effect_summary, 64);
  let keep = false;
  if (!cancel && soloCards.reveal.has(i)) {
    const flags = { keep, surge };
    yield* soloCards.reveal.run(c.i, soloAPI, { S, c, i, flags });
    ({ keep, surge } = flags)
  }
  if (treach && !keep) S.ed.push(c);
  if (surge) { explain(c.name, 'Surge', ['Buka satu kartu pertemuan tambahan.'], 'Surge tetap berlaku meski teks Saat dibuka dibatalkan.', i); yield* reveal() }
  recycle()
}
// Wolf Rider is an enemy in play only while making its shadow attack.
function gandalfTargets() {
  const rider = S.players ? S.wolf : S.attacking, targets = enemies().filter(e => !effects15() || allows(e, 'damage', 'player'));
  return batchRules() && rider?.i === 92 && !targets.includes(rider) && !S.ed.includes(rider) ? [...targets, rider] : targets
}
function* enter(...v: Parameters<typeof do_enter>): Step { const [c] = v; return yield* caused(c.i, do_enter(...v), 'Masuk', undefined) }
function* do_enter(c: Unit, from: Unit[], temp = false): Step {
  pull(from, c); S.team.push(c); c.temp = temp; note(c.name + ' bergabung' + (temp ? ' sampai akhir fase' : '') + '.'); fx('play', c);
  yield* soloCards.enter.run(c.i, soloAPI, { S, c, from, temp });
  yield* soloDurin.joined(0,c,from===S.hand && !temp);
  yield* soloElves.joined(0,c,from===S.hand && !temp)
}
const ranged = (k: Unit) => [4, 16, 44, 131,E.haldir,E.greenwood,E.orophin,E.archer,E.rumil].includes(k.i), able = (c: Unit) => !c.t && allows(c, 'attack'),
  canPlayAlly = () => ![125, 126].includes(S.q) || !S.allyPlayed,
  strikeTargets = () => S.fight.filter(() => S.team.some(able)).concat(S.stage.filter(c => c.type === 'Enemy' && S.team.some(h => h.i === 8 && able(h)))),
  blockable = () => S.fight.filter(e => !e.done && !attackBlock(e)),
  hurt = () => S.team.filter(k => k.d > 0),
  payable = (c: Unit) => cardPayment(c).enough;
function targets(c:Unit) { return cardModules.playTargets(soloAPI,S,c,0) }
function phaseRestriction(i: number) {
  if ([38, 39, M.waste].includes(i) && S.phase !== 2) return 'Tunggu fase ' + phases[2] + '.';
  if ((i === 48 || !priorRules() && [50, 52].includes(i)) && S.phase !== 5) return 'Tunggu fase ' + phases[5] + '.';
  return ''
}
function inspectPlay(c:Unit,p:Seat|null,planning:boolean,free=false) {
  const api=p===null?soloAPI:teamAPI
  const q=cardPayment(c,p,undefined,free)
  return cardModules.playPlan(api,S,q,planning)
}
// Project only the fields needed by the hand inspector. Never hand the
// renderer a payment pool, a target object, or an option's generator value.
function inspectHand(prompt: import('./src/engine').Prompt & {plan?:boolean}, viewer: Seat|null, uid:number) {
  if (!['window','action'].includes(prompt.mode ?? '') || viewer === null ||
      !engineCore.inVisibleHand(S, prompt, viewer, uid)) return null
  const p = prompt.p ?? null
  const card = (p === null ? S : S.players[p]!).hand.find(c => c.u === uid)!
  const {q,reason,targets,players} = inspectPlay(card,p,p === null ? S.phase === 1 : !!prompt.plan)
  const {cost,printed,available,minimum,free,variable,enough,noTarget,canChoose,offer,discounted} = q
  const rows = (quote:typeof q) => engineCore.allocation(quote).rows.map(({h,before,after}) => ({
    h:{i:h.i, name:h.name, ctrl:h.ctrl, q:h.q, matches:!!match(h,card.sphere)}, before, after
  }))
  return {
    q:{card:{i:card.i,type:card.type,sphere:card.sphere},cost,printed,available,minimum,free,variable,
      enough,noTarget,canChoose,offer,discounted,rows:rows(q),
      fullRows:offer && available>=offer.normal ? rows(cardPayment(card,p,offer.normal)) : null},
    reason, targets:targets?.map(({u,name,ctrl}) => ({u,name,ctrl})), players:players?.slice()
  }
}
function reason(c:Unit,free=false) {
  return inspectPlay(c,null,S.phase===1,free).reason
}
function* use(...v: Parameters<typeof do_use>): Step { const [c] = v; return yield* caused(c.i, do_use(...v), 'Mainkan', undefined) }
function* do_use(c: Unit,free=false): Step {
  const i=c.i, plan=inspectPlay(c,null,S.phase===1,free)
  const selected=yield* cardModules.choosePlay(soloAPI,S,plan)
  if(!selected)return
  const {k,amount}=selected
  const n=yield* settlePlay(c,null,amount,free)
  note(c.name + ' dimainkan · ' + n + ' bekal.');
  if (c.type === 'Ally') { S.allyPlayed = true; yield* enter(c, S.hand); return }
  pull(S.hand, c); fx('play', c);
  if (c.type === 'Attachment') { yield* attach(k!, c); return }
  if(i>=E.celeborn)yield* soloElves.event(0,c,k??undefined);
  else if (i>=D.dain) yield* soloDurin.event(0,c,k??undefined);
  else if ((yield* soloCards.play.run(c.i, soloAPI, { S, c, k: k!, n, i })) === 'handled') return;
  S.bin.push(c)
}
function abilities() { return cardModules.abilities(soloAPI, S).concat(soloDurin.abilities(0),soloElves.abilities(0)) }
function* ability(...v: Parameters<typeof do_ability>): Step<unknown> { const [c] = v; return yield* caused(c.i, do_ability(...v), 'Aksi', undefined) }
function* do_ability(c: Unit): Step<unknown> {
  let h = S.team.find(k => k.a.includes(c)) || c;
  if (c.i < O.raid && ![6, 33, 115, 116, 117].includes(c.i)) { note('Kemampuan · ' + c.name); fx('ready', h) }
  if(c.i>=E.celeborn)return yield* soloElves.action(0,c,h);
  if(c.i>=D.dain) return yield* soloDurin.action(0,c,h);
  return yield* soloCards.action.run(c.i, soloAPI, { S, c, h })
}
function* windowActions(title: string, desc: string | (() => string), next: string, force = false, valid = () => true, forecast: (() => Preview) | null = null): Step {
  while (valid()) {
    let cards = S.hand.filter(c => !reason(c)), ab = abilities();
    if (!force && !cards.length && !ab.length) return;
    let c = yield* previewChoice(ask(title, typeof desc === 'function' ? desc() : desc, [opt(next, null), ...pickCards(cards), ...pickCards(ab)], 'window', { cards, ab }), forecast?.());
    if (!c) return;
    if (cards.includes(c)) yield* use(c); else yield* ability(c)
  }
}
function* phase(p: Phase): Step {
  if (effects15()) expireBonuses('phase');
  for (let c of [...S.team]) if (c.temp || c.boost) {
    let shuffleBack: Pass | undefined = c.boost;
    if (c.temp && c.boost) shuffleBack = yield* ask('Beorn dan Sneak Attack', 'Kedua efek jatuh pada akhir fase. Pilih mana yang berlaku lebih dulu.', [opt('Kembali ke tangan', false), opt('Kocok ke dek', true)]);
    yield* caused(shuffleBack ? 45 : 24, leave(c, shuffleBack ? 'shuffle' : 'return'), 'Akhir fase')
  }
  pushCause('Akhir fase ' + phases[S.phase], 'Durasi', 'Bonus dan pengurangan yang hanya berlaku selama fase ini berakhir.');
  if (!effects15()) expireBonuses('phase');
  if (S.cave) S.cave.lost = false;
  S.bonus = 0; S.together = false; S.spears = false; popCause(); checkpoint12(p); engineCore.setPhase(S, p); note('Fase ' + phases[p]);
}
function* quest(...v: Parameters<typeof do_quest>): Step { return yield* caused('Peserta misi', do_quest(...v), 'Misi', S.team.some(questReady) ? 'Peserta biasanya lelah saat berangkat. Galadriel dan Naith Guide bisa membuat peserta tetap siap.' : 'Peserta lelah saat berangkat dan tetap menyumbang tekad kecuali dikeluarkan dari misi.') }
function* do_quest(): Step {
  if (S.q === 127) applyEffect(127, orc, "Wajib", "Awal fase misi memunculkan Orc Guard dari atas dek pemain."); recycle();
  if (S.cfg.detail || S.sc === 4 || oathDens().length || S.team.some(by(13)) || S.hand.some(c => [24, 65, 68, 26, 21, 22, 49].includes(c.i) && !reason(c))) yield* windowActions('Awal misi', 'Kamu dapat memakai aksi sebelum memilih peserta.', 'Pilih peserta');
  let sel: Unit[] = [];
  while (true) {
    let k = yield* previewChoice(ask('Pilih peserta misi', 'Klik karakter siap. Sisakan pembela untuk menghadapi musuh.', [opt('Kirim ke misi', null), ...pickCards(ready().filter(h=>h.i!==E.galadriel))], 'select', { sel, job: 'quest' }), { panel: 'quest' });
    if (!k) break;
    if (!pull(sel, k)) sel.push(k)
  }
  for (let h of sel) { h.t = !questReady(h); h.q = true }
  for(const h of sel) yield* soloElves.commit(h);
  note('Peserta misi · ' + (sel.map(c => c.name).join(', ') || 'tidak ada'));
  yield* cardModules.soloQuestEffects(soloAPI, S, sel);
  if (S.cfg.detail || abilities().some(c => c.i>=D.dain || [9, 29].includes(c.i)) || S.hand.some(c=>c.i>=D.dain && !reason(c))) yield* windowActions('Sebelum membuka kartu', 'Gunakan aksi yang tersedia sebelum kartu pertemuan dibuka.', 'Buka pertemuan');
  let n = questReveals(1);
  for (let i = 0; i < n; i++)yield* reveal();
  yield* windowActions('Hasil misi', () => {
    const {force,opposition,delta,raise}=questScore()
    return force+' tekad melawan '+opposition+' ancaman. '+(delta>0?'Maju '+delta+' langkah.':delta===0?'Seimbang.':'Ancaman naik '+raise+'.')
  }, 'Selesaikan misi', true, undefined, () => ({ panel: 'result' }));
  const {force,opposition,delta,raise}=questScore()
  roundEvent12('resolve', { i: force }, opposition); note('Misi · '+force+' tekad − '+opposition+' ancaman = '+delta)
  if (delta > 0) yield* caused('Hasil misi', progress(delta), 'Misi', force+' tekad − '+opposition+' ancaman. Kemajuan mengisi lokasi aktif lebih dulu.');
  if (raise) { applyEffect('Misi gagal', () => threat(raise, 'Misi gagal'), 'Misi', opposition+' ancaman − '+force+' tekad. Selisih menaikkan ancaman pemain.'); for (let j of S.stage.filter(by(108))) { let o = yield* pick(j.name, 'Kocok kembali satu objektif ke dek pertemuan.', S.stage.filter(objective)); if (o) applyEffect(108, () => { o.guard = null; S.enc.push(take(S.stage, o)); shuffle(S.enc) }) } }
  S.team.forEach(h => h.q = false)
}
function* travel(...v: Parameters<typeof do_travel>): Step { return yield* caused('Perjalanan', do_travel(...v), 'Fase', 'Lokasi aktif berhenti menyumbang ancaman di area. Kemajuan misi akan mengisinya lebih dulu.') }
function do_travel(): Step { return cardModules.do_travel(soloAPI, S) }
const orderEnemy = (a: Unit, b: Unit) => effectiveCost(b) - effectiveCost(a);
function* encounter(): Step {
  let a = S.stage.filter(c => c.type === 'Enemy').sort(orderEnemy);
  let k = yield* pick('Hadapi musuh', S.q === 123 ? 'Hanya pertemuan sukarela pada tahap ini.' : 'Pilih satu musuh secara sukarela. Musuh dengan ambang ≤ ' + S.threat + ' tetap mendekat otomatis.', a.filter(e => e.i !== 94 || a.length === 1), true, e => effectiveCost(e) <= S.threat && S.q !== 123 ? 'Otomatis' : 'Sukarela');
  if (k) yield* engage(k);
  if (S.cfg.detail) yield* windowActions('Periksa ambang', 'Kamu masih bisa mengubah ancaman sebelum musuh mendekat.', 'Periksa musuh');
  if (S.q !== 123) while (true) {
    let legal = S.stage.filter(c => c.type === 'Enemy' && effectiveCost(c) <= S.threat).sort(orderEnemy);
    if (!legal.length) break;
    let tied = legal.filter(e => effectiveCost(e) === effectiveCost(legal[0]!));
    let e = tied.length === 1 ? tied[0]! : yield* pick('Ambang sama', 'Tentukan musuh yang mendekat dahulu.', tied);
    yield* engage(e)
  }
}
function deal(e: Unit) { if (S.enc.length) { let s = S.enc.shift()!; e.sh.push(s); return s } }
function* attack(...v: Parameters<typeof do_attack>): Step { const [c] = v; return yield* caused('Serangan ke ' + c.name, do_attack(...v), 'Serangan', 'Penyerang dilelahkan. Pertahanan dikurangi satu kali dari total serangan.') }
function* do_attack(e: Unit, list: Unit[],bonus=0): Step {
  let names = list.map(h => h.name).join(' + ');
  for (let h of list) { h.t = true; fx('strike', h, 0, e) }
  traceChanges();
  if (yield* cardModules.soloValorAttack(soloAPI, S, list, e)) return;
  let valid = () => board().includes(e) && list.some(h => S.team.includes(h));
  if (S.cfg.detail) yield* windowActions('Sesudah deklarasi', names + ' menyerang ' + e.name + '. Aksi sekarang bisa menambah kekuatan.', 'Hitung serangan', false, valid);
  if (!valid()) return;
  let attackers = list.filter(h => S.team.includes(h)), power = strikePower(attackers,e,bonus);
  for (let h of attackers) if (atk(h, e) !== atk(h)) {
    let id = h.i === 8 && S.stage.includes(e) ? 8 : has(h,E.bow)?E.bow:53;
    explain(requiredAt(C, id).name, 'Berkelanjutan', [h.name + ' · Serangan ' + atk(h) + ' → ' + atk(h, e) + ' melawan ' + e.name], (h.i === 8 && S.stage.includes(e) ? 'Dúnhere menyerang sendiri ke area ancaman. ' : '') + (has(h, 53) && trait(e, 'Orc') ? 'Blade of Gondolin memberi +1 per pedang melawan Orc.' : has(h,E.bow)?'Bow of the Galadhrim memberi +2 melawan musuh yang tidak terlibat denganmu.':''), id);
  }
  if (S.cfg.detail) yield* windowActions('Kekuatan ditetapkan', power + ' serangan sudah dihitung. Bonus berikutnya tidak mengubah total ini.', 'Terapkan serangan', false, valid);
  if (!valid()) return;
  const result=strikeResult(e,power,attackers), n=result.hits
  const line=names+' · '+power+' serang − '+result.armor+' bertahan'+(result.blocked?' · Luka pertempuran dicegah.':' = '+n+' luka.')
  note(line); explain('Serangan ke ' + e.name, 'Serangan', [line], attackers.length===1 && attackers[0]?.i===E.runner?'Mirkwood Runner menyerang sendiri dan mengabaikan pertahanan musuh.':'Jumlahkan kekuatan semua penyerang. Kurangi pertahanan musuh sekali.');
  clash(attackers,e,result)
  if (cavePillar(e)) { e.d += n; note('Cracked Pillar · ' + e.d + ' / 4 luka.'); return }
  if (yield* damage(e, n, attackers.map(h => h.name).join(' + '))) {
    yield* cardModules.soloVictoryEffects(soloAPI, attackers, e);
  }
  if (S.cfg.detail) yield* windowActions('Sesudah menyerang', 'Gunakan aksi sebelum serangan berakhir.', 'Akhiri serangan')
}
// Pursued by Shadow tests exhaustion separately from the ability to return
// a card to a player's hand. Mendor belongs to the scenario.
function pursuedTargets(allies: Unit[]) {
  const exhausted = allies.filter(h => h.t);
  return { choices: priorRules() ? exhausted : exhausted.filter(h => h.type === 'Ally'), raise: !exhausted.length }
}
function* shadow(...v: Parameters<typeof do_shadow>): Step { const [, , j] = v; return yield* caused(j.i, do_shadow(...v), 'Bayangan', j.shadow_summary ?? undefined) }
function* do_shadow(e: Unit, defs: Unit[], s: Unit): Step {
  let un = !defs.some(h => S.team.includes(h));
  note('Bayangan · ' + s.name + ' · ' + (s.shadow_summary || 'tanpa efek')); fx('shadow', s);
  if (!s.shadow_summary) { explain(s.name, 'Bayangan', ['Tidak ada efek bayangan untuk ' + e.name + '.']); return }
  if (!oathCannotCancel(s.i, true) && (yield* response(62, 'Batalkan bayangan ' + s.name + ' · ' + s.shadow_summary))) { explain('Hasty Stroke', 'Respons', ['Bayangan ' + s.name + ' dibatalkan.'], requiredAt(C, 62).effect_summary, 62); return }
  let oldExtra = S.extra;
  explain(s.name, 'Bayangan', [e.name + ' · ' + s.shadow_summary], un ? 'Tanpa pembela.' : 'Serangan dihadapi pembela.', s.i);
  yield* soloCards.shadow.run(s.i, soloAPI, { S, s, e, defs, un });
  if (oldExtra !== S.extra) explain(s.name, 'Bayangan', [e.name + ' · Serangan ' + (atk(e) + oldExtra) + ' → ' + (atk(e) + S.extra)], s.shadow_summary, s.i);
  yield* cardModules.soloShadowAftermath(soloAPI, S, e);
}
function* enemyAttack(...v: Parameters<typeof do_enemyAttack>): Step { const [c] = v; return yield* caused(c.i, do_enemyAttack(...v), 'Serangan', 'Luka sama dengan serangan setelah efek bayangan dikurangi pertahanan pembela.') }
function* do_enemyAttack(e: Unit, wolf = false): Step {
  S.attacking = e; S.extra = 0; S.ignore = false; e.done = true;
  if (S.sc === 4) { delete S.returnOnKill; delete S.threatOnHit; if (yield* soloCave.cancelWarg(e, 0)) return }
  yield* cardModules.soloAttackStart(soloAPI, e, wolf);
  let valid = () => wolf ? !S.ed.includes(e) : board().includes(e);
  if (S.cfg.detail) yield* windowActions('Sebelum membela', e.name + ' sudah menyerang. Kamu masih bisa menyiapkan pembela.', 'Pilih pembela', false, valid);
  if (!valid()) return;
  let defs: Unit[] = [];
  while (S.team.some(h => able(h) && !defs.includes(h))) {
    let h: Unit | null = yield* previewChoice(ask('Bertahan', e.name + ' menyerang dengan kekuatan ' + atk(e) + '. Bayangan bisa mengubah hasil.', [...pickCards(S.team.filter(able).filter(h => !defs.includes(h)), h => def(h) + ' pertahanan'), opt(defs.length ? 'Cukup' : 'Tanpa pembela', null)], 'target', { enemy: e, sel: defs }), { kind: 'defend', enemy: e });
    if (!h) break; defs.push(h); h.t = true; if (!S.together || wolf && !priorRules()) break
  }
  if (defs.length) cue("guard", defs[0]);
  yield* cardModules.soloDefenseEffects(soloAPI, S, defs, e, valid);
  if (!valid()) return;
  if (S.cfg.detail) { yield* windowActions('Sebelum bayangan', 'Pakai aksi sebelum membuka kartu bayangan.', 'Buka bayangan', false, valid); if (!valid()) return }
  const seen = new Set<Unit>(), wasBlank = priorRules() && e.sh.length > 0 && e.sh.every(s => !s.shadow_summary);
  if (batchRules()) yield* shadowSeries14(e, valid, ask, s => shadow(e, defs, s));
  else while (e.sh.some(s => !seen.has(s))) {
    let s = e.sh.find(k => !seen.has(k))!; seen.add(s); yield* shadow(e, defs, s)
  }
  const current=()=>defenseResult(e,defs,S)
  const describe=({power,armor,hits,members}=current())=>e.name+' · '+power+' serang − '+armor+' bertahan = '+hits+' luka. '+(!members.length?'Satu pahlawan menanggung semuanya.':'')
  yield* windowActions('Serangan musuh',describe,'Terapkan luka',true,valid,()=>defensePreview(e,current()))
  if(!valid())return
  const result=current(),{members:g,hits:n}=result
  const d=g.length===1?g[0]:n?yield* previewChoice(pick('Penerima luka',n+' luka dari '+e.name+'.',g.length?g:heroes(),false,h=>life(h)+' nyawa'),defensePreview(e,result,'damage')):null
  explain(e.name,'Serangan',[describe(result)],S.ignore?'Efek Despair mengabaikan pertahanan.':g.length?'Pertahanan mengurangi serangan, paling rendah sampai nol.':'Tanpa pembela, satu pahlawan menerima semua luka.',e.i)
  clash([e],d||g[0],result,g)
  const remaining=d?life(d):0
  if(d){
    fx('strike',e,0,d)
    const {overkill}=engineCore.woundResult(n,remaining)
    if(e.i===93)S.trollHit=d
    yield* damage(d,n,e.name)
    S.trollHit=null
    if(e.i===93 && overkill)applyEffect(93,()=>threat(overkill,e.name),'Wajib','Luka melebihi sisa nyawa. Selisihnya menaikkan ancaman.')
  }
  note(e.name + ' menyerang · ' + n + ' luka.');
  if (S.sc === 4) yield* soloCave.after(e, 0, S, n, remaining, !!d && n >= remaining);
  if (S.cfg.detail) yield* windowActions('Sesudah luka', 'Selesaikan aksi sebelum serangan berakhir.', 'Akhiri serangan', false, valid);
  if (!valid()) return;
  cardModules.soloAttackEnd(soloAPI, S, e, wasBlank);
  if (wolf && !batchRules()) clearShadows(e)
}
// Delayed shadows are tied to one attack. Resolve a fresh attack, including
// its own delayed effects, before resuming this queue.
function afterShadows14(e: Unit, ctx: AttackContext, decide: Decide, log: Log, repeat: () => Step): Step { return cardModules.afterShadows14(sharedAPI, S, e, ctx, decide, log, repeat) }
function* soloDelayed14(e: Unit): Step {
  yield* afterShadows14(e, S, ask, note, function*() {
    if (!enemies().includes(e) || attackBlock(e)) return;
    yield* discardShadows14([e], 0, soloDecide14);
    yield* supportShadow(e, deal(e)); yield* enemyAttack(e);
    yield* soloDelayed14(e)
  })
}
function* combat(): Step {
  for (let e of [...S.fight].sort(orderEnemy)) yield* supportShadow(e, deal(e));
  let riders = [];
  if (blockable().length || S.cfg.detail || soloElves.abilities(0).length || S.hand.some(c=>c.i>=E.celeborn&&!reason(c))) yield* windowActions('Awal pertempuran', 'Gunakan aksi sebelum musuh menyerang.', 'Siap bertahan');
  while (blockable().length || (!batchRules() && S.wolves.length)) {
    let a = blockable(), wolf = !batchRules() && !!S.wolves.length;
    let e = wolf ? S.wolves.shift()! : a.length === 1 ? a[0]! : yield* pick('Urutan serangan', 'Pilih musuh yang menyerang lebih dulu.', a);
    yield* enemyAttack(e, wolf);
    if (batchRules()) yield* soloDelayed14(e);
    else while (S.oathRepeat || S.oathReturn) {
      const repeat = S.oathRepeat, back = S.oathReturn;
      delete S.oathRepeat; delete S.oathReturn;
      if (back && S.fight.includes(e)) { oathReturn(e); note(e.name + ' kembali ke area ancaman.') }
      if (repeat && S.fight.includes(e) && !attackBlock(e)) {
        note('Goblin Runners · ' + e.name + ' menyerang lagi.');
        clearShadows(e);
        yield* supportShadow(e, deal(e)); yield* enemyAttack(e)
      }
    }
    S.attacking = null; if (wolf && !S.ed.includes(e)) riders.push(e)
  }
  let legal = () => strikeTargets().concat(S.team.some(able) ? pillarTargets(0) : []).filter(e => !e.hit);
  while (true) {
    if (enemies().length || pillarTargets(0).length) yield* windowActions('Serangan balasan', 'Siapkan penyerang atau perkuat seranganmu.', legal().length ? 'Pilih musuh' : 'Lanjutkan');
    if (!legal().length) break;
    let e = yield* pick('Pilih musuh', 'Tiap musuh boleh diserang satu kali. Gabungkan beberapa penyerang.', legal(), true, caveProjection);
    if (!e) break;
    let sel: Unit[] = [];
    while (true) {
      let a = S.team.filter(h => able(h) && (S.fight.includes(e) || cavePillar(e) || h.i === 8));
      let k = yield* previewChoice(ask('Pilih penyerang', 'Serang ' + e.name + '. Pilih satu karakter atau lebih.', [opt(sel.length ? 'Serang' : 'Kembali', null), ...pickCards(a)], 'select', { job: 'attack', enemy: e, sel }), { kind: 'attack', enemy: e });
      if (!k) break; if (!pull(sel, k)) sel.push(k)
    }
    if (sel.length) { e.hit = true; yield* attack(e, sel) }
  }
  if (batchRules()) {
    riders.push(...S.wolves.splice(0));
    yield* discardShadows14([...enemies(), ...riders], 0, soloDecide14)
  } else for (let e of enemies()) clearShadows(e);
  if (effects15()) expireBonuses('phase');
  if (timing13()) yield* combatEnd13(ask, note, soloSniper13, reveal);
  else for (const e of S.stage.filter(by(94))) yield* soloSniper13(e);
  for (let e of riders) { clean(e); S.enc.unshift(e); note('Wolf Rider kembali ke atas dek pertemuan setelah pertempuran.') }
}
function* refresh(...v: Parameters<typeof do_refresh>): Step { return yield* caused('Pemulihan', do_refresh(...v), 'Fase', 'Kartu yang lelah disiapkan kembali. Luka tidak pulih otomatis.') }
function* do_refresh(): Step {
  for (let h of S.team) {
    let n = count(h, 79) * 2; if (h.t && n) {
      if (h.r < n || !(yield* previewChoice(yes('Caught in a Web', 'Bayar ' + n + ' bekal dari ' + h.name + ' agar siap kembali.', 'Bayar'), { panel: 'fixed', card: printedGear(79), host: h, cost: n }))) { explain(requiredAt(C, 79).name, 'Berkelanjutan', [h.name + ' tetap lelah. Biaya ' + n + ' bekal tidak dibayar.'], requiredAt(C, 79).effect_summary, 79); continue }
      applyEffect(79, () => change(h, -n), 'Biaya')
    }
    const tired=h.t; h.t = false; if(tired)yield* soloElves.refresh(h)
  }
  gear().forEach(a => a.t = false); applyEffect('Pemulihan', () => threat(1, 'Pemulihan'), 'Fase', 'Ancaman pemain naik 1 tiap ronde.'); if (S.loc?.i === 103) applyEffect(103, () => threat(1, requiredAt(C, 103).name));
  if (S.cfg.detail || S.hand.some(c => (c.i === 24 || c.i>=E.celeborn) && !reason(c)) || abilities().some(c => c.i>=E.celeborn || [19, 35, 9, 11, 29, 31, 27, 10].includes(c.i))) yield* windowActions('Akhir ronde', 'Kartu kembali siap. Kamu masih bisa memakai aksi.', 'Ronde berikut');
  if (effects15()) {
    pushCause('Akhir ronde', 'Durasi', 'Bonus fase dan ronde berakhir sebelum efek penutup.');
    expireBonuses('phase'); expireBonuses('round'); popCause()
  }
  for (let h of [...S.team]) {
    if (h.temp || h.boost) {
      let mix: Pass | undefined = h.boost; if (h.temp && mix) mix = yield* ask('Beorn dan Sneak Attack', 'Pilih efek akhir fase yang berlaku lebih dulu.', [opt('Kembali ke tangan', false), opt('Kocok ke dek', true)]);
      yield* caused(mix ? 45 : 24, leave(h, mix ? 'shuffle' : 'return'), 'Akhir fase'); continue
    }
    yield* cardModules.soloRoundDeparture(soloAPI, h);
  }
  if (timing13()) yield* roundEnd13(ask, note, (_, n, t) => threat(n, t), damage);
  if (S.paths) soloPaths.endRound();
  pushCause('Akhir ronde', 'Durasi', 'Bonus ronde seperti Forest Spider dan Mendor’s Support berakhir.'); for (let c of board().concat(gear())) Object.assign(c, { used: false, done: false, hit: false, rush: 0, support: 0 });
  popCause(); cue('refresh'); checkpoint12(null); S.round++; beginRound12(0); S.allyPlayed = false; S.support = false
}
// Only the active mode's zones are installed. Keep the serialized keys of older games.
function initializeState(start: Pick<GameState, 'cfg' | 'seed' | 'uid' | 'sc' | 'easy' | 'phase' | 'round' | 'team' | 'fight' | 'stage' | 'enc' | 'ed' | 'victory' | 'q' | 'bonus' | 'progress' | 'setting' | 'campaign' | 'log'> & Partial<GameState>) {
  return start as GameState
}
function init(cfg: Config) {
  let { d, sc, easy, camp, seed } = cfg;
  S = initializeState({ cfg, seed, uid: 0, d, sc, easy, round: 1, phase: 0, team: [], dead: [], stage: [], fight: [], hand: [], log: [], fx: [], enc: [], bin: [], ed: [], victory: [], iron: [], wolves: [], q: requiredAt([118, 122, 125, O.raid, B.dark], sc), bonus: 0, progress: 0, setting: true, campaign: !!camp });
  S.team = heroSet(cfg).map(card); S.threat = sum(S.team, h => h.threat_cost ?? 0) + (camp?.penalty || 0);
  if (easy) S.team.forEach(c => c.r++);
  S.deck = listFor(cfg).map(card);
  if (camp && !camp.mini && camp.include !== false && (sc || camp.support)) S.deck.push(card(132));
  shuffle(S.deck); draw(6);
  C.forEach((c, i) => {
    if (c.type !== 'Quest' && data.meta.encounter_decks[requiredAt(scenarios, sc)]!.sets.includes(c.encounter_set ?? '')) {
      let copies = easy ? c.easy : c.copies;
      for (let j = 0; j < (copies ?? 0); j++)S.enc.push(card(i))
    }
  });
  if (sc === 3) prepareOath();
  if (sc === 4) prepareCaves();
  if (data.paths) initPaths(mirkwoodAPI, S, camp, sc);
  if (camp?.burden) S.enc.push(card(camp.burden));
  if (!sc) { for (let i of [87, 90]) S.stage.push(take(S.enc, S.enc.find(by(i)))) }
  if (sc === 2) S.enc = S.enc.filter(c => c.i !== 109 && !objective(c));
  shuffle(S.enc);
}
function* setup(...v: Parameters<typeof do_setup>): Step { return yield* caused('Persiapan skenario', do_setup(...v), 'Aturan', undefined) }
function do_setup(): Step { return cardModules.do_setup(soloAPI, S) }
// Rebuilt by deterministic replay. Keep derived, public history outside S,
// the option stream and the save file. Each frame contains numbers, not cards.
const roundBooks12 = new WeakMap<GameState, RoundLog[]>();
function roundPoint12() {
  const players = (S.players || [S]).map((s, p) => {
    const team = S.players ? S.team.filter(c => c.ctrl === p) : S.team;
    return {
      threat: s.threat, out: !!s.out, resources: sum(team.filter(c => c.type === 'Hero'), c => c.r),
      heroes: team.filter(c => c.type === 'Hero').map(c => ({ id: c.u, i: c.i, r: c.r, d: c.d })), allies: team.filter(c => c.type !== 'Hero').length
    }
  });
  return { players, q: S.q, ...(S.sc === 4 ? { target: goal() } : {}), progress: S.progress, location: S.loc && { i: S.loc.i, p: S.loc.p }, first: S.first }
}
function beginRound12(phase: number) {
  const book = roundBooks12.get(S) || [];
  roundBooks12.set(S, book);
  book.push({ round: S.round, phase, start: roundPoint12(), steps: [], events: [] })
}
function checkpoint12(next: number | null) {
  const r = roundBooks12.get(S)?.at(-1);
  if (!r || next === r.phase) return;
  const point = roundPoint12();
  r.steps.push({ phase: r.phase, point });
  if (next === null) r.end = point;
  else r.phase = next
}
function roundEvent12(type: string, c: Partial<Pick<Unit, 'i' | 'ctrl'>>, n: number, source = '') {
  const r = roundBooks12.get(S)?.at(-1);
  if (!r || !n && type !== 'resolve') return;
  r.events.push({ phase: r.phase, type, i: c.i, p: c.ctrl, n, source })
}
function noteRoundDamage12(c: Unit, n: number, source: string) {
  if (S.team.includes(c)) roundEvent12('wound', c, n, source);
  else if (c.type === 'Enemy' && life(c) <= 0) roundEvent12('kill', c, 1, source)
}
// Shared operations are stable. Resolve the active session only when a rule runs.
const sharedAPI = Object.freeze({ C, by, forced13, has, heroes, enemies, oathReturn });
const mirkwoodAPI = Object.freeze({
  state: () => S,
  ranged, wp, stopAttack, canPlayAlly,
  C, allies, allows, batchRules, by, canEnter, card,
  caveDark, caveStage, caveTorch, clean, clearShadows, cue, darkChapter,
  effects15, enemies, goal, has, heroes, life, locations, match,
  modify, oathMine, oathReturn, pull, questers, rand, take, ready,
  risk, shuffle, stageProtected, timing13, tired, trait, withMendor
});
function soloScenarioPick(_p: Seat, title: string, desc: string, list: Unit[], pass?: false, sub?: Describe): Step<Unit>
function soloScenarioPick(_p: Seat, title: string, desc: string, list: Unit[], pass: boolean, sub?: Describe): Step<Unit | null>
function soloScenarioPick(_p: Seat, title: string, desc: string, list: Unit[], pass = false, sub?: Describe) {
  return pass ? pick(title, desc, list, true, sub) : pick(title, desc, list, false, sub)
}
function questReady(h:Unit) {
  return h.guideRound===S.round || (h.entered===S.round && S.team.some(g=>g.i===E.galadriel && g.ctrl===h.ctrl))
}
function* vilya(p:Seat,x:Unit,blocked:string,play:()=>Step<unknown>,put:()=>Step,confirm:()=>Step<Pass>):Step {
  const s=S.players?.[p]??S
  if(!blocked && x.cost!=='X' && (yield* confirm())){
    if(x.type==='Ally'){yield* put();return}
    s.hand.push(x)
    yield* play()
    if(!s.hand.includes(x))return
    pull(s.hand,x)
  }
  s.deck.push(x)
}
const soloElves = cardModules.lorienRules(mirkwoodAPI,{
  players:()=>[0],seat:()=>S,log:note,pick:soloScenarioPick,yes:(_,...args)=>yes(...args),ask:(_,t,d,a)=>ask(t,d,a),
  draw:(_,n)=>draw(n),raise:(_,n,t)=>threat(n,t),hit:damage,splash,heal,detach,responses:ordered,
  enter:(_,c,from)=>enter(c,from),leave:(h,back)=>leave(h,back?'return':'discard',back),
  returned:(_,c)=>cardModules.soloLeaveEffects(soloAPI,S,c,false,false,false),
  attack,free:(_p,x)=>vilya(0,x,x.type==='Ally'?(canEnter(x)?'':'unik'):reason(x,true),
    ()=>use(x,true),()=>enter(x,[x]),()=>yes('Vilya',x.name+' · Masukkan tanpa biaya? Jika dilewati, kartu masuk ke bawah dek.'))
});
const soloDurin = cardModules.durinRules(mirkwoodAPI, {
  seat: () => S, log:note, pick:soloScenarioPick, yes:(_, ...args)=>yes(...args), ask:(_,t,d,a)=>ask(t,d,a),
  draw:(_,n)=>draw(n), raise:(_,n,t)=>threat(n,t), enter:(_,x,from)=>enter(x,from), heal:recover, detach, progress, responses:ordered
});
const soloPaths = data.paths && pathRules(mirkwoodAPI, {
  players: () => [0], seat: () => S, log: note, pick: soloScenarioPick, yes: (_, ...args) => yes(...args),
  choice: (_, title, desc, a, b) => ask(title, desc, [opt(a, true), opt(b, false)]), make: i => card(i), attach, detach, hit: damage, heal, progress, draw: (_, n) => draw(n), reveal, raise: (_, n, t) => threat(n, t)
});
const soloCave = data.caves && caveRules(mirkwoodAPI, {
    discarded:soloDurin.discarded,
  mendor: () => mendorResponse(() => [0], () => yes('Mendor', 'Siapkan Mendor dan tarik 1 kartu?'), (_, n) => draw(n)),
  players: () => [0], seat: () => S, log: note, pick: soloScenarioPick, yes: (_, ...args) => yes(...args),
  choose: (_, title, desc, options) => ask(title, desc, options.map(([name, v]) => opt(name, v))),
  attach, enter: (_, x) => enter(x, []), leave: h => leave(h, 'discard'), progress, reveal, hit: damage,
  raise: (_, n, title) => threat(n, title), finish
});
const soloOath = data.oath && oathRules(mirkwoodAPI, {
    discarded:soloDurin.discarded,
  players: () => [0], seat: () => S, log: s => note(s), pick: soloScenarioPick, yes: (_, ...args) => yes(...args),
  engage: e => engage(e), hit: damage, discard: h => leave(h, 'discard'), remove: removeField, advance: check, progress,
  enter: (_, x, bin) => enter(x, bin), draw: (_, n) => draw(n), raise: (_, n, title) => threat(n, title), reveal
});
const soloAPI = Object.freeze({
  soloDurin, soloElves, recover, canPlayAlly, phaseRestriction,
  C, able, allies, allows, applyEffect, ask, attach, attachmentForm,
  attack, batchRules, blockable, board, by, canEnter, card, caused,
  caveTorchActions, change, check, chooseAmount, cue, damage, deal, deckTitle,
  detach, draw, effects15, enemies, enemyAttack, engage, enter, exhaust,
  explain, fateHint, finish, fogEffect, fx, gandalfTargets, gear, goal,
  has, heal, held, heroes, hurt, leave, life,
  locations, match, modify, money, note, oathBlocked, oathDens, objective,
  opt, optional, orc, ordered, pay, payable, permanent, pick,
  pickCards, popCause, previewChoice, printedGear, priorRules, progress, pull, pursuedTargets,
  pushCause, questers, rand, take, ranged, ready, removeField, response, reveal,
  roundEvent12, scenarios, sharedGoblins, shuffle, soloCave, soloOath, soloPaths, splash,
  stageProtected, stopAttack, strikeTargets, supportShadow, takeValor, threat, timing13, tired,
  trait, types, untap, valorAvailable, yes
});
// The renderer still addresses the table as S. Bind that name only for the
// synchronous step being resumed. Detached sessions restore both the displayed
// board and its scene subscription, even if a card handler throws.
function runTable(config: Config, driver: Driver, detached: boolean) {
  const { init, opening, watch, paths, ...round } = driver;
  const turns = engineCore.runGame({
    ...round,
    initialize() { init(config); beginRound12(-1) },
    setup: function*() { yield* opening(config) },
    after: { ...round.after, 5: [...(round.after?.[5] || []), function*() { if (S.sc === 4 && !timing13()) yield* watch() }] },
    ending: error => !!S.end && error === S.end,
    resolve: function*() { if (S.paths) yield* paths.resolve() }
  });
  return engineCore.createSession(turns, (state, step) => {
    const previous = S, listener = sceneListener;
    let completed = false;
    try {
      S = state as GameState;
      if (detached) sceneListener = null;
      const result = step();
      completed = true;
      return { state: S, result }
    } finally {
      if (detached || !completed) S = previous;
      sceneListener = listener
    }
  })
}
// Reconstruct privately. The caller decides whether to adopt the result, inspect
// a journal, or keep playing headless. No storage or presentation side effects.
function prepareSession(config: Config, history: number[], bookmark?: import('./src/engine').Bookmark, detached = false) {
  const previous = S, listener = sceneListener;
  const copy = structuredClone(config);
  markSession(copy, bookmark);
  try {
    sceneListener = null;
    const session = (copy.seats ? coop.game : game)(copy, detached);
    const prompt = engineCore.replay(index => {
      if (index !== undefined) {
        const state = session.position() as GameState;
        if (state.fx) state.fx = []
      }
      return session.next(index)
    }, history);
    const state = session.position() as GameState;
    engineCore.verifyPosition(state, bookmark);
    return { config: copy, history: [...history], session, state, prompt }
  } finally {
    S = previous;
    sceneListener = listener
  }
}
function openSession(config: Config, bookmark?: import('./src/engine').Bookmark) {
  const {session} = prepareSession(config, bookmark?.hist ?? [], bookmark, true);
  return {
    viewFor: session.viewFor,
    detailFor(seat: Seat | null, uid: number) {
      const pending = session.prompt;
      if (!pending) return null;
      const previous = S;
      try {
        S = session.position() as GameState;
        return inspectHand(pending, seat, uid)
      } finally { S = previous }
    },
    respond(seat: Seat, index: number) { session.respond(seat, index) }
  }
}
function game(cfg: Config, detached = false) {
  return runTable(cfg, {
    init, transition: phase, order: () => [0], live: () => true,
    opening: function*() {
      if (cfg.explain) { Object.assign(S, { tracing: true, traces: [], batch: 0, causes: [] }); traceChanges() }
      if (S.threat >= 50) threat(0);
      yield* setup()
    },
    resources: function*() {
      soloDurin.resource(0);
      applyEffect('Bekal ronde ' + S.round, () => { for (let h of heroes()) change(h, 1); draw(1) }, 'Fase', 'Setiap pahlawan aktif mendapat 1 bekal. Pemain menarik 1 kartu.');
      for (let h of heroes()) if (has(h, 134)) applyEffect(134, () => change(h, 1))
    },
    plan: () => windowActions('Persiapan', () => S.hand.some(c => !reason(c)) ? 'Pilih kartu berpendar untuk dimainkan. Bekal yang tersisa bisa disimpan.' : 'Tidak ada kartu tangan yang bisa dimainkan. Periksa kemampuan atau lanjut ke misi.', 'Lanjut ke misi', true),
    quest, travel, encounter, combat, refresh,
    after: cfg.detail ? {
      0: [() => windowActions('Akhir fase bekal', 'Gunakan aksi sebelum fase Persiapan.', 'Ke persiapan')],
      2: [() => windowActions('Akhir misi', 'Pakai aksi sebelum melanjutkan perjalanan.', 'Lanjutkan')],
      3: [() => windowActions('Usai perjalanan', 'Pakai aksi sebelum pertemuan.', 'Lanjutkan')],
      4: [() => windowActions('Akhir pertemuan', 'Gunakan aksi sebelum bayangan dibagikan.', 'Ke pertempuran')]
    } : {3:[function*(){if(abilities().some(by(D.map))) yield* windowActions('Usai perjalanan','Gunakan peta untuk mengganti lokasi aktif.','Lanjutkan')}]},
    watch: () => soloCave.watch(), paths: soloPaths
  }, detached)
}
// Kampanye normal. State of a won scenario is immutable during preparation.
function chronicleId() { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9) }
function freshCamp(ids: number[], id: string, legacy = false): Campaign {
  validateHeroes(ids);
  return { id, heroes: [...ids], fallen: [], penalty: 0, items: [], log: [], legacy, support: legacy, burden: null, prison: null }
}
function conclude(state = S) {
  if (!state.cfg.camp || !state.end?.win) throw Error('Selesaikan skenario ini dahulu.');
  const cfg = state.cfg, sc = state.sc, base = heroSet(cfg), dead = state.dead.map(c => c.i), live = heroes(state);
  let camp = { ...freshCamp(base, cfg.camp.id), ...cfg.camp };
  if ((camp.log || []).length !== chapterNo(camp, sc) - 1) throw Error('Urutan bab tidak sesuai dengan jurnal.');
  camp.fallen = [...new Set([...camp.fallen, ...dead])];
  camp.items = camp.items.filter(([, id]) => !camp.fallen.includes(id));
  let gained = [];
  if (darkChapter(camp, sc)) gained = pathResolution(state, camp);
  else if (sc === 0) {
    camp.burden = state.q === 121 ? 135 : 136; camp.support = true;
    gained = [132, camp.burden]
  } else if (sc === 1) {
    camp.items = live.flatMap(h => h.a.filter(permanent).map((a): [number, number] => [a.i, h.i]));
    const wounded = live.filter(h => h.d === Math.max(...live.map(c => c.d)));
    const next = engineCore.nextSeed(state.seed);
    camp.prison = wounded[Math.floor(next / 4294967296 * wounded.length)]!.i;
    camp.tied = wounded.length > 1; gained = camp.items.map(x => x[0])
  } else {
    if (!camp.full) camp.completed = true;
    camp.reward = state.team.some(by(131)) || !!state.mendor;
    if (camp.reward) gained.push(131)
  }
  let points = state.threat + sum(state.dead, c => c.threat_cost ?? 0) + sum(live, h => h.d) + 10 * (state.round - 1) - victory(state);
  const chapter: Chapter = { sc, round: state.round, threat: state.threat, points, dead, gained, heroes: [...base], penalty: camp.penalty, stage: state.q, injuries: live.map(h => [h.i, h.d]), cards: listFor(cfg).length, attempt: cfg.attempt || 1 };
  if (state.paths) { if (!darkChapter(camp, sc)) camp.paths = structuredClone(state.paths); chapter.paths = structuredClone(camp.paths!) }
  camp.log = [...camp.log, chapter];
  let ids = base.map(i => dead.includes(i) ? null : i), fallback = [];
  for (let j = 0; j < 3; j++)if (ids[j] === null && sc + 1 < campaignEnd(camp) && !heroIds.some(i => (i>=E.celeborn ? camp.lorien : i<D.dain || camp.durin!==false) && !pool132.has([...camp.fallen, ...ids, ...base], i))) {
    let id = requiredAt(base, j); ids[j] = id; camp.fallen = camp.fallen.filter(i => i !== id); fallback.push(id)
  }
  return { camp, ids, fallback, sc: sc + 1, base: [...base], list: [...listFor(cfg)], name: cfg.customName || 'Dek rombongan', easy: cfg.easy, detail: !!cfg.detail }
}
function eligible(r: ReturnType<typeof conclude>, j: number) {
  const hero = requiredAt(r.base, j), dead = r.camp.fallen.includes(hero);
  const swapped = r.ids.some((h, k) => k !== j && !r.camp.fallen.includes(requiredAt(r.base, k)) && h !== r.base[k]);
  if (!dead && (swapped || r.fallback.includes(hero))) return [];
  return heroIds.filter(i => (i>=E.celeborn ? r.camp.lorien : i<D.dain || r.camp.durin!==false) && !pool132.has(r.camp.fallen, i) && !pool132.has(r.ids, i) && (!pool132.has(r.base, i) || i === hero))
}
function chooseMember(r: ReturnType<typeof conclude>, j: number, i: number) {
  if (!eligible(r, j).includes(i)) throw Error('Pahlawan ini tidak tersedia untuk posisi tersebut.');
  r.ids[j] = i
}
function penaltyFor(r: ReturnType<typeof conclude>) {
  return r.camp.penalty + r.ids.filter((id, j) => id !== null && id !== r.base[j]!).length + r.fallback.length
}
function nextConfig(r: ReturnType<typeof conclude>, seedValue: number) {
  if (r.sc < 1 || r.sc >= campaignEnd(r.camp) || r.camp.log.length !== chapterNo(r.camp, r.sc) - 1) throw Error('Bab tujuan tidak valid.');
  const ids = r.ids.filter((i): i is number => i !== null);
  validateHeroes(ids);
  if (ids.some(id => pool132.has(r.camp.fallen, id))) throw Error('Pahlawan gugur tidak boleh kembali.');
  const voluntary = r.ids.filter((i, j) => i !== r.base[j] && !r.camp.fallen.includes(r.base[j]!));
  if (voluntary.length > 1 || ids.some((id, j) => id !== r.base[j] && pool132.has(r.base, id))) throw Error('Hanya satu pahlawan yang boleh diganti secara sukarela.');
  const camp = { ...r.camp, heroes: [...ids], penalty: penaltyFor(r) };
  // If the recorded prisoner retired, keep the original log and use the normal random draw.
  return setupRoster({ party: [...ids], camp, sc: r.sc, build: 'custom', list: [...r.list], customName: r.name, easy: r.easy, detail: r.detail, attempt: 1, seed: seedValue })
}
// Two to four seats share the encounter board. owner is immutable, ctrl follows control.
const { coop, teamAPI } = (() => {
  const seat = (p: Seat) => requiredAt(S.players, p), live = (p: Seat) => S.players[p] != null && !S.players[p].out, order = (from: number = S.first) => engineCore.playerOrder(S.players, from),
    next = (p: Seat) => requiredAt(order(p + 1), 0), others = (p: Seat) => order().filter(j => j !== p),
    label = (p: Seat) => 'Pemain ' + (p + 1), mine = (p: Seat, list = S.team) => list.filter(c => c.ctrl === p),
    ownH = (p: Seat) => mine(p, heroes()), foes = (p: Seat) => mine(p, S.fight), free = (p: Seat) => mine(p, ready()), who = (c: Unit) => c.ctrl == null ? '' : label(c.ctrl),
    piece = (i: number, p: Seat) => engineCore.forSeat(card(i), p) as Unit, toss = (c: Unit) => {
      clean(c)
      if (c.owner == null) {
        delete c.ctrl
        S.ed.push(c)
      } else {
        c.ctrl = c.owner
        seat(c.owner).bin.push(c)
      }
    },
    tell = (s: string, i?: number) => { S.log.push({ msg: s, i, r: S.round, p: S.phase }); if (S.log.length > 500) S.log.shift() },
    choose = engineCore.option, skip = (t = 'Lewati') => choose(t, null),
    options = (a: Unit[], f?: Describe) => a.map(c => choose(c.name, c, c, f ? f(c) : [who(c), c.hit_points ? life(c) + ' nyawa' : '', c.type === 'Hero' ? c.r + ' bekal' : ''].filter(Boolean).join(' · '))),
    blocked = (c: Unit) => !able(c), active = () => S.team.concat(field()), unique = canEnter,
    funds = (p: Seat, c: Unit) => money(c,p),
    canPay = (p: Seat, c: Unit) => cardPayment(c,p).enough,
    win = (ok: boolean, msg: string) => { S.end = { win: ok, msg }; throw S.end };
  function* ask<T>(p: Seat, title: string, desc: string, opts: Choice<T>[], extra = {}): Step<T | null> {
    if (!opts.length || !live(p)) return null;
    return yield* decision({ p, title, desc, opts, ...extra })
  }
  function pick(p: Seat, title: string, desc: string, list: Unit[], pass?: false, sub?: Describe): Step<Unit>
  function pick(p: Seat, title: string, desc: string, list: Unit[], pass: boolean, sub?: Describe): Step<Unit | null>
  function* pick(p: Seat, title: string, desc: string, a: Unit[], pass = false, f?: Describe): Step<Unit | null> {
    if (!a.length) return null;
    return yield* ask(p, title, desc, [...options(a, f), ...(pass ? [skip()] : [])], { mode: 'target' })
  }
  function* yn(p: Seat, t: string, d: string, yes = 'Gunakan'): Step<Pass> { return yield* ask(p, t, d, [choose(yes, true), skip()]) }
  function* player(p: Seat, c: Unit, allowed = order()): Step<Seat> {
    if (allowed.length === 1) return allowed[0]!;
    const recipient = yield* ask(p, c.name, 'Pilih pemain yang menerima efek.', allowed.map(j => choose(label(j), j, null, seat(j).threat + ' ancaman · ' + seat(j).hand.length + ' kartu tangan')))
    if (recipient == null) throw Error('Tidak ada pemain yang bisa menerima efek.')
    return recipient
  }
  function init2(config: Config) {
    const n = config.seats.length;
    if (n < 2 || n > 4 || !Number.isInteger(config.first) || !config.seats[config.first] || !pool132.distinct(config.seats.flatMap(x => x.ids))) throw Error('Setiap pemain perlu tiga pahlawan berbeda.');
    const { sc, first, easy, camp, seed } = config;
    S = initializeState({ cfg: config, sc, seed, first, uid: 0, easy, round: 1, phase: 0, setting: true, team: [], fight: [], stage: [], enc: [], ed: [], victory: [], players: [], log: [], bonus: 0, q: requiredAt([118, 122, 125, O.raid, B.dark], sc), progress: 0, campaign: !!camp });
    config.seats.forEach(({ ids, list, support }, index) => {
      const p = index as Seat;
      if (!deckStatus(ids, list).ready) throw Error('Dek ' + label(p) + ' belum siap.');
      let a = ids.map(i => piece(i, p)); for (let h of a) h.r = +easy; S.team.push(...a);
      const deck = list.map(i => piece(i, p)); if (!camp?.mini && camp?.support && support !== false) deck.push(piece(132, p));
      shuffle(deck); S.players.push({ deck, hand: deck.splice(0, 6), dead: [], bin: [], iron: [], threat: sum(a, c => c.threat_cost ?? 0) + (camp?.penalty || 0) + (camp?.personal?.[p] || 0) })
    });
    for (let i = sc === 4 ? O.troop : sc === 3 ? O.spiders : 73; i <= (sc === 4 ? B.eyes : sc === 3 ? O.arrows : 117); i++) {
      if (requiredAt(C, i).type === 'Quest') continue;
      let c = requiredAt(C, i); if (!data.meta.encounter_decks[requiredAt(scenarios, sc)]!.sets.includes(c.encounter_set ?? '') || sc === 2 && (i === 109 || i >= 115)) continue;
      for (let j = 0; j < ((easy ? c.easy : c.copies) ?? 0); j++)S.enc.push(card(i))
    }
    if (sc === 3) prepareOath();
    if (sc === 4) prepareCaves();
    if (data.paths) initPaths(mirkwoodAPI, S, camp, sc);
    if (camp?.burden) S.enc.push(card(camp.burden)); shuffle(S.enc)
  }
  function draw2(p: Seat, n: number) {
    let s = seat(p); if (!live(p)) return;
    const result = engineCore.drawOutcome(n, S.loc?.i, s.iron.length);
    if (result === 'none') return;
    if (result === 'blocked') return tell('Enchanted Stream menghalangi tarikan ' + label(p) + '.', 86);
    if (result === 'discard') { toss(s.iron.pop()!); return tell(effects15() ? 'Iron Shackles dibuang sebagai pengganti tarikan ' + label(p) + '.' : 'Iron Shackles membatalkan tarikan ' + label(p) + '.', 112) }
    let a = s.deck.splice(0, n); s.hand.push(...a); if (a.length) cue('draw', null, a.length); tell(label(p) + ' menarik ' + a.length + ' kartu.')
  }
  function changeFirst(n: Seat) {
    S.first = n; let m = S.team.find(by(131)); if (m) engineCore.changeControl(m, n)
  }
  function eliminate(p: Seat) {
    if (!live(p)) return; let s = seat(p); s.out = true; tell(label(p) + ' tereliminasi. Musuh kembali ke area ancaman.');
    s.threat = 50;
    if (!order().length) win(false, 'Semua pemain tereliminasi.');
    if (S.first === p) changeFirst(next(p));
    if (S.prison?.ctrl === p) { let h = S.prison; S.prison = null; for (let a of h.a.splice(0)) drop(a); s.dead.push(h); S.lostPrisoner = true; tell('Tawanan ikut tereliminasi. Syarat tahap kedua tak bisa dipenuhi. Gunakan Menu untuk mengulang skenario.') }
    for (let e of foes(p)) { pull(S.fight, e); clearShadows(e); e.ctrl = null; S.stage.push(e) }
    for (let h of mine(p)) { for (let a of h.a.splice(0)) drop(a); pull(S.team, h); if (h.type === 'Hero') s.dead.push(h); else toss(h) }
    for (let h of active()) for (let a of h.a.filter(c => c.ctrl === p)) { pull(h.a, a); drop(a) }
    for (let a of s.iron.splice(0)) toss(a); for (let a of s.hand.splice(0)) toss(a); for (let a of s.deck.splice(0)) toss(a)
  }
  function threat2(p: Seat, n: number, why?: string, defer = false) {
    if (!live(p) || !n) return; const s = seat(p), old = s.threat; s.threat = Math.max(0, s.threat + n);
    roundEvent12('threat', { ctrl: p }, s.threat - old, why);
    tell(why + ' · ' + label(p) + ' · Ancaman ' + old + ' → ' + s.threat); if (!defer && s.threat >= 50) eliminate(p)
  }
  function heal2(c: Unit, n: number) { let v = Math.min(n, c.d); c.d -= v; roundEvent12('heal', c, v); if (v) cue('heal', c, v); if (v) tell(c.name + ' pulih ' + v + ' luka.') }
  function drop(a: Unit) {
    if (objective(a)) { if (effects15()) clean(a); a.ctrl = null; S.stage.push(a) }
    else if (!permanent(a)) toss(a)
  }
  function* detach2(a: Unit): Step {
    for (let s of S.players) if (pull(s.iron, a)) { toss(a); return }
    let h = active().find(c => c.a.includes(a)); if (!h || permanent(a)) return;
    pull(h.a, a); tell(a.name + ' dilepas dari ' + h.name + '.', a.i); drop(a);
    if (S.team.includes(h) && life(h) <= 0) yield* leave2(h, 'dead')
  }
  function* attach2(h: Unit, a: Unit): Step {
    if (!h || !active().includes(h)) return;
    h.a.push(attachmentForm(a)); if (S.team.includes(h)) engineCore.changeControl(a, controllerOf(h));
    tell(a.name + ' terpasang pada ' + h.name + '.', a.i);
    if (h.a.filter(restricted).length > 2) yield* detach2(yield* previewChoice(pick(controllerOf(h), 'Batas Restricted', 'Maksimal dua. Pilih yang dilepas.', h.a.filter(restricted)), { panel: 'drop', host: h, card: a }))
  }
  function* pay2(p: Seat, c: Unit, n?:number): Step {
    const q=cardPayment(c,p,n)
    if(!q.enough || q.cost==='X')throw Error('Bekal tidak mencukupi.')
    n=q.cost
    if (!n) return;
    const pool=q.pool
    let first = null;
    if (q.canChoose) {
      let h = yield* previewChoice(ask<Unit | 'manual' | null>(p, 'Bayar ' + n + ' bekal', c.name + ' · Pilih sumber atau gunakan pembayaran otomatis.', [choose('Bayar otomatis', null), ...options(pool), choose('Atur tiap bekal', 'manual')]), { panel: 'pay', card: c, pool, cost: n, payer: p });
      if (h === 'manual') { while (n-- > 0) { let a = engineCore.manualPayment(pool,n+1).available.map(r=>r.h), x = a.length === 1 ? a[0]! : yield* previewChoice(pick(p, 'Pilih sumber bekal', c.name + ' · Sisa ' + (n + 1) + ' bekal.', a), { panel: 'manual', card: c, pool, remaining: n + 1 }); x.r-- } return }
      first = h;
    }
    const {plan}=engineCore.allocation(q,first)
    pool.forEach((h, i) => h.r -= plan[i]!)
  }
  function* response2(i: number, msg: string, allowed = order()): Step<boolean> {
    for (let p of allowed) {
      let c = seat(p).hand.find(by(i)); if (!live(p) || !c || !canPay(p, c)) continue;
      if (yield* previewChoice(yn(p, c.name, msg + ' · Bayar ' + paymentLabel(cardPayment(c,p)) + '?'), { panel: 'response', card: c })) {
        yield* pay2(p, c); toss(take(seat(p).hand, c)); tell(label(p) + ' memainkan ' + c.name + '.', i); return true
      }
    } return false
  }
  function* leave2(c: Unit, why = 'dead', troll = false, batch = false): Step {
    if (!S.team.includes(c)) return;
    let p = controllerOf(c), s = seat(p), hero = c.type === 'Hero', dead = why === 'dead', scar = mine(p, gear()).filter(by(137)).length;
    if (dead) roundEvent12('lost', c, 1);
    tell(c.name + (dead ? ' gugur.' : ' meninggalkan permainan.'));
    if (!batch && c.i === 131 && S.sc < 2) win(false, 'Mendor meninggalkan permainan.');
    for (let a of c.a.splice(0)) drop(a); pull(S.team, c); clean(c); if (c.owner == null) delete c.ctrl; else c.ctrl = c.owner;
    if (hero) { s.dead.push(c); if (!batch && !ownH(p).length && S.prison?.ctrl !== p) eliminate(p) }
    else if (c.i !== 131) {
      if (why === 'hand') seat(ownerOf(c)).hand.push(c);
      else if (why === 'shuffle') { let d = seat(ownerOf(c)).deck; d.push(c); shuffle(d) }
      else toss(c)
    }
    if (batch) return;
    yield* teamElves.left(p,c);
    yield* cardModules.teamLeaveEffects(teamAPI, S, c, troll, dead, hero, scar, p, s);
  }
  function* remove2(c: Unit, batch = false): Step {
    clearShadows(c); for (let a of [...c.a]) yield* detach2(a);
    if (S.loc === c) { cue('explore', c); S.loc = null } pull(S.stage, c); pull(S.fight, c);
    for (let o of S.stage) if (o.guard === c) o.guard = null;
    c.ctrl = null; clean(c);
    if (c.victory_points) S.victory.push(c);
    else if (c.i === 138) toss(c.backing!);
    else discardEncounter(c);
    yield* cardModules.teamExploredEffects(teamAPI, c);
    if (!batch) yield* teamValor14(c)
  }
  function teamValor14(c: Unit): Step { return cardModules.teamValor14(teamAPI, S, c) }
  function* hurt2(c: Unit, n: number, troll = false, source = ''): Step<boolean> {
    if (c && caveChiefSafe(c)) { tell('Goblin Chieftain tidak bisa dilukai sampai tahap IV mencapai 8 kemajuan.', B.chief); return false }
    if (!c || n <= 0 || !active().includes(c) && c !== S.wolf) return false;
    const recipient=yield* teamDurin.redirect(c,n);
    if(recipient!==c) { yield* hurt2(recipient,n,troll,source);return false }
    markTeamWound(c, n, source);
    if (cavePillar(c)) return false; // Valor can wound the pillar, but only exploration removes it.
    if (life(c) <= 0) {
      if (S.team.includes(c)) yield* leave2(c, 'dead', troll);
      else if (c === S.wolf) { S.wolf = null; if (!priorRules()) yield* remove2(c) }
      else { yield* remove2(c); if (c.i === 75 && S.q === 120) win(true, 'Ungoliant’s Spawn dikalahkan.'); yield* advance() }
      return true
    }
    yield* cardModules.teamSurviveDamage(teamAPI, c, n);
    return false
  }
  function markTeamWound(c: Unit, n: number, source: string) {
    c.d += n; noteRoundDamage12(c, n, source); cue('hurt', c, n); tell(c.name + ' menerima ' + n + ' luka · ' + Math.max(0, life(c)) + ' nyawa tersisa.')
  }
  function responsesTeam14(losses: Loss[], gloin: Unit | undefined, n: number): Step { return cardModules.responsesTeam14(teamAPI, S, losses, gloin, n) }
  function* splash2(a: Unit[], n = 1, source = 'Efek kartu'): Step {
    if (!batchRules() || a.length < 2) { for (const c of [...a]) yield* hurt2(c, n, false, batchRules() ? source : ''); return }
    yield* simultaneous14(a, n, source, {
      log: tell, wound: markTeamWound, leave: c => leave2(c, 'dead', false, true), remove: c => remove2(c, true), end: win,
      eliminate: () => { for (const p of order()) if (!ownH(p).length && S.prison?.ctrl !== p) eliminate(p) },
      order, raise: threat2, decide: ask, advance, valor: teamValor14, responses: responsesTeam14
    })
  }
  function* exhaust2(p: Seat, n: number, t: string): Step {
    while (n-- && free(p).length) { let c = yield* pick(p, t, 'Pilih karakter yang dilelahkan.', free(p)); if (c) c.t = true }
  }
  function engage2(e: Unit, p: Seat): Step { recordEngagement(p); return cardModules.engage2(teamAPI, S, e, p) }
  function orc2(p: Seat) { let b = seat(p).deck.shift(); if (b) { let e = card(138); e.backing = b; e.ctrl = p; S.fight.push(e); recordEngagement(p); tell('Orc Guard menghadapi ' + label(p) + '.') } }
  function* progress2(n: number, l?: Unit | null): Step {
    if (n <= 0) return; let loc = l || S.loc, exploredTrail = false;
    if (loc) {
      let v = locationShare(loc, n); loc.p += v; roundEvent12('loc', loc, v); n -= v; tell(loc.name + ' · +' + v + ' kemajuan.');
      if (loc.p >= (loc.quest_points ?? 0)) {
        yield* remove2(loc);
        if (S.sc === 4) {
          const crossing = S.q === B.chasm && cavePillar(loc)
          yield* teamCave.explored(loc)
          if (crossing) return
        }
        exploredTrail = loc.i === O.trail
      } if (l && !exploredTrail) return
    }
    if (!l && n && S.sc === 4) {
      const allowed = allowedProgress(n);
      if (n > allowed) tell(S.cave.lost ? 'Lost in the Dark · kemajuan misi dicegah.' : S.q === B.chasm ? 'The Chasm · selesaikan Cracked Pillar.' : 'Collapsed Mine · maksimal 4 kemajuan misi per ronde.');
      n = allowed; countCaveProgress(n)
    }
    if (!l && n && takesProgress()) {
      S.progress += n; roundEvent12('quest', { i: S.q }, n); cue('progress', null, n); tell(requiredAt(C, S.q).name + ' · +' + n + ' kemajuan.');
      if (S.q === 126 && S.prison && (yield* yn(S.first, 'Bebaskan tawanan', S.prison.name + ' menerima 1 luka. Nazgûl akan datang.', 'Bebaskan'))) {
        let h = S.prison; S.prison = null; S.team.push(h); yield* hurt2(h, 1); S.stage.push(card(109)); tell('Tawanan bebas. Nazgûl muncul.', 109)
      }
      yield* advance()
    }
    if (exploredTrail) yield* teamOath.trail()
  }
  function advance(): Step { return cardModules.advance(teamAPI, S) }
  function refill() { if (!S.enc.length && S.phase === 2 && S.ed.length) S.enc = shuffle(S.ed.splice(0)) }
  function* reveal2(o?: Unit | null): Step {
    refill(); let c = S.enc.shift(); if (!c) return;
    let i = c.i, t = c.name, treach = c.type === 'Treachery', surge = [92, 104, 113, 136, O.runners, M.shiny, M.guilt].includes(i), keep = false;
    cue('reveal', c); teamElves.reveal(c); tell('Terungkap · ' + t, i);
    if (objective(c)) { S.stage.push(c); if (o) yield* reveal2(o); yield* reveal2(c); return }
    if (S.sc === 4) teamCave.tunnels(c);
    if (!treach) {
      S.stage.push(c); if (o) o.guard = c;
      if (c.type === 'Enemy' && questers().some(by(5)) && (yield* hurt2(c, 1))) return
    }
    if ([110, 113, O.eyes, M.shiny].includes(i)) for (let p of order()) threat2(p, 1, t);
    if (teamCards.reveal.has(i)) {
      let el = S.team.find(x => x.i === 7 && !x.t);
      const prior = priorRules();
      if (!oathCannotCancel(i) && prior && treach && el && (yield* yn(controllerOf(el), 'Eleanor', 'Lelahkan Eleanor untuk membatalkan ' + t + ' dan membuka kartu pengganti?'))) {
        el!.t = true; S.ed.push(c); yield* reveal2(); if (surge) yield* reveal2(); return
      }
      const result = yield* engineCore.cancelWindow(oathCannotCancel(i) ? [] : order(),
        p => response2(64, 'Batalkan efek Saat dibuka dari ' + t + '?', [p]),
        function*(p) { return !prior && treach && el?.ctrl === p && !!(yield* yn(p, 'Eleanor', 'Lelahkan Eleanor untuk membatalkan ' + t + ' dan membuka kartu pengganti?')) });
      if (result === 'replace') {
        el!.t = true; S.ed.push(c); tell('Eleanor membatalkan ' + t + ' dan membuka pengganti.', 7);
        if (surge) { tell(t + ' · Surge berlaku sebelum kartu pengganti.', i); yield* reveal2() }
        yield* reveal2(o); return
      }
      if (result !== 'cancel') {
        const first = S.first, ps = order(), flags = { keep, surge };
        yield* teamCards.reveal.run(c.i, teamAPI, { S, c, i, t, first, ps, flags });
        ({ keep, surge } = flags)
      } else tell('Efek Saat dibuka dari ' + t + ' dibatalkan.', 64)
    }
    if (treach && !keep) S.ed.push(c);
    if (surge) { tell(t + ' · Surge membuka kartu tambahan.', i); yield* reveal2() } refill()
  }
  function* enter2(p: Seat, c: Unit, mode = 'effect'): Step {
    c.ctrl = p; c.temp = mode === 'sneak'; S.team.push(c); tell(c.name + ' bergabung dengan ' + label(p) + '.', c.i);
    let t = c.name;
    yield* teamCards.enter.run(c.i, teamAPI, { S, c, p, mode, t });
    yield* teamDurin.joined(p,c,mode==='play');
    yield* teamElves.joined(p,c,mode==='play')
  }
  const fighters = (p: Seat, e: Unit) => mine(p).filter(h => !blocked(h) && (cavePillar(e) ? p === S.first : S.stage.includes(e) ? h.i === 8 : e.ctrl === p || ranged(h))),
    legalTargets = (p: Seat) => enemies().filter(e => fighters(p, e).length), allBins = () => order().flatMap(j => seat(j).bin);
  function targets2(p:Seat,c:Unit) { return cardModules.playTargets(teamAPI,S,c,p) }
  function reason2(p:Seat,c:Unit,planning=false,free=false) {
    return inspectPlay(c,p,planning,free).reason
  }
  function* use2(p: Seat, c: Unit,free=false): Step<boolean | void> {
    const s=seat(p), i=c.i, t=c.name, plan=inspectPlay(c,p,S.phase===1,free)
    const selected=yield* cardModules.choosePlay(teamAPI,S,plan)
    if(!selected)return false
    const {k,j,h,amount}=selected
    const n=yield* settlePlay(c,p,amount,free)
    pull(s.hand, c); cue('play', c); tell(label(p) + ' memainkan ' + t + ' · ' + n + ' bekal.', i);
    if (c.type === 'Ally') { S.allyPlayed = true; yield* enter2(p, c, 'play'); return }
    if (c.type === 'Attachment') { yield* attach2(k!, c); return }
    if (i>=E.celeborn) yield* teamElves.event(p,c,k??undefined);
    else if (i>=D.dain) yield* teamDurin.event(p,c,k??undefined);
    else if ((yield* teamCards.play.run(c.i, teamAPI, { S, c, k: k!, p, j: j!, h: h!, n, i, s, t })) === 'handled') return;
    toss(c)
  }
  function abilities2(p: Seat) { return cardModules.abilities(teamAPI, S, p).concat(teamDurin.abilities(p),teamElves.abilities(p)) }
  function* ability2(p: Seat, c: Unit): Step<unknown> {
    let i = c.i, s = seat(p), h = S.team.find(x => x.a.includes(c)) || c, t = c.name;
    if(c.i>=E.celeborn)return yield* teamElves.action(p,c,h);
    if(c.i>=D.dain) return yield* teamDurin.action(p,c,h);
    const outcome = yield* teamCards.action.run(c.i, teamAPI, { S, c, p, i, h, s, t });
    if (c.i >= O.raid) return outcome;
    if (outcome === false) return false;
    if (outcome === 'eliminated') return;
    cue('ability', c); tell(label(p) + ' menggunakan ' + t + '.', i)
  }
  function* actions(title: string, desc: string | (() => string), pass = 'Lanjutkan', planning: Seat | null = null, force = false, forecast: (() => Preview) | null = null): Step {
    // Appendix I: everyone has a turn. Only the active planner may play non-events.
    const compactPlan = planning != null && !S.cfg.detail;
    let passes = 0, p = compactPlan ? planning : S.first;
    while (passes < order().length) {
      if (planning != null && !live(planning)) return;
      if (!live(p)) p = next(p);
      let plan = planning === p, cards = seat(p).hand.filter(c => !reason2(p, c, plan)), ab = abilities2(p), a = [...cards, ...ab];
      let note = typeof desc === 'function' ? desc() : desc;
      if (planning != null && !plan) note = label(planning) + ' sedang menyusun pasukan. Kamu boleh memakai aksi atau lewat.';
      let x = ((force && (planning == null || plan)) || a.length) ? yield* previewChoice(ask(p, title, note, [skip(plan || planning == null ? pass : 'Lewati aksi'), ...options(a, c => cards.includes(c) ? 'Mainkan · ' + paymentLabel(cardPayment(c,p)) : 'Gunakan · ' + who(c))], { mode: 'action', plan }), forecast?.()) : null;
      if (x) {
        const played = yield* (cards.includes(x) ? use2(p, x) : ability2(p, x));
        if (played === false && !priorRules()) continue;
        passes = 0;
      } else { if (compactPlan) return; passes++ }
      if (!compactPlan) p = next(p);
    }
  }
  function* expirePhase2(): Step {
    if (effects15()) expireBonuses('phase');
    for (let h of [...S.team]) if (h.temp || h.boost) {
      let mix: Pass | undefined = h.boost; if (h.temp && mix) mix = timing13() ? yield* ask(S.first, 'Beorn dan Sneak Attack', 'Pemain pertama memilih efek akhir fase. Setelah Beorn pergi, efek kedua kehilangan sasarannya.', [choose('Kocok ke dek', true), choose('Kembali ke tangan', false)]) : yield* yn(controllerOf(h), 'Beorn dan Sneak Attack', 'Kocok Beorn ke dek? Lewati untuk kembali ke tangan.');
      yield* leave2(h, mix ? 'shuffle' : 'hand')
    }
    if (!effects15()) expireBonuses('phase');
    S.players.forEach(s => s.together = false);
    S.bonus = 0
  }
  function* phase2(n: Phase): Step {
    yield* expirePhase2(); if (S.cave) S.cave.lost = false; checkpoint12(n); engineCore.setPhase(S, n); tell('Ronde ' + S.round + ' · ' + phases[n]);
  }
  function* selectMany(p: Seat, t: string, a: Unit[], verb: string, detail: (sel: Unit[]) => string, contribution:(h:Unit,sel:Unit[])=>string, enemy?: Unit): Step<Unit[]> {
    let sel: Unit[] = [];
    for (; ;) {
      let k = yield* ask(p, t, detail(sel), [skip(verb + (sel.length ? ' · ' + sel.length : '')), ...options(a, h => sel.includes(h) ? 'Batal pilih' : contribution(h,sel))], { mode: 'select', sel: [...sel], enemy });
      if (!k) return sel;
      if (!pull(sel, k)) sel.push(k)
    }
  }
  // A response window starts with the first player. Empty seats pass silently.
  // A pass is temporary until every active player passes in succession.
  function* priority13(title: string, queue: TeamTask[]): Step {
    yield* engineCore.responses(queue, {
      order, next,
      choose: function*(p, choices) {
        if (choices.length > 1) {
          const k = yield* ask(p, title, 'Pilih respons berikutnya. Setelah satu respons, giliran beralih ke pemain berikutnya.', [
            ...choices.map((x, i) => choose(x.label || requiredAt(C, x.id).name, i, null, x.text)), skip('Lewati respons')], { mode: 'priority' });
          return k == null ? null : choices[k]
        }
        const x = requiredAt(choices, 0);
        if (x.target || (yield* previewChoice(yn(p, requiredAt(C, x.id).name, x.text), x.preview))) return x
      },
      run: function*(chosen, p) {
        const used = yield* chosen.run();
        if (used === false) return false;
        tell(label(p) + ' · Respons ' + requiredAt(C, chosen.id).name + ' · ' + chosen.text, chosen.id)
      }
    })
  }
  function questResponses13(groups: Unit[]): Step { return cardModules.questResponses13(teamAPI, S, groups) }
  function attackResponses13(e: Unit, attackers: Unit[]): Step { return cardModules.attackResponses13(teamAPI, S, e, attackers) }
  function guardResponses13(e: Unit, defs: Unit[], valid: () => boolean): Step { return cardModules.guardResponses13(teamAPI, S, e, defs, valid) }
  function* quest2(): Step {
    if (S.q === 127) for (let p of order()) orc2(p); refill();
    if (S.cfg.detail || S.sc === 4 || oathDens().length) yield* actions('Awal misi', 'Gunakan aksi sebelum memilih peserta.');
    for (let p of order()) {
      if (!live(p)) continue;
      const a=free(p).filter(h=>h.i!==E.galadriel)
      const sel=a.length?yield* previewChoice(selectMany(p,'Pilih peserta misi',a,'Kirim ke misi',x=>{
        const {force,opposition}=questScore(x)
        return 'Tekad tim '+force+' · Ancaman area '+opposition+'. Sisakan pembela.'
      },(h,sel)=>engineCore.contributionAfter(statContext(),h,'willpower',[...sel,h].filter(x=>!questReady(x)))+' tekad'),{panel:'quest'}):[]
      const groups=[...sel]
      for (let h of sel) { h.t = !questReady(h); h.q = true }
      for(const h of sel) yield* teamElves.commit(h);
      tell(label(p) + ' mengirim ' + (sel.map(x => x.name).join(', ') || '0 karakter') + '.')
      if (timing13()) { yield* questResponses13(groups); continue }
      yield* cardModules.legacyTeamQuestEffects(teamAPI, S, groups);
    }
    if (S.cfg.detail || order().some(p=>teamElves.abilities(p).length || teamDurin.abilities(p).length || seat(p).hand.some(c=>c.i>=D.dain && !reason2(p,c)))) yield* actions('Sebelum membuka pertemuan', 'Kalian dapat memakai aksi misi.');
    let n = questReveals(order().length);
    tell('Buka ' + n + ' kartu pertemuan untuk ' + order().length + ' pemain.', S.q); while (n--) yield* reveal2();
    yield* actions('Hasil misi', () => {
      const {force,opposition,delta}=questScore()
      return force+' tekad bersama − '+opposition+' ancaman = '+delta+'. Gunakan aksi atau lewatkan.'
    }, 'Setujui hasil', null, true, () => ({ panel: 'result' }));
    const {force,opposition,delta,raise}=questScore()
    roundEvent12('resolve',{i:force},opposition);tell('Misi · '+force+' tekad − '+opposition+' ancaman = '+delta+'.')
    if(delta>0)yield* progress2(delta)
    if(raise){
      for(const p of order())threat2(p,raise,'Misi gagal')
      for (let e of S.stage.filter(by(108))) { let c = yield* pick(S.first, e.name, 'Kocok satu objektif yang belum diklaim.', S.stage.filter(objective)); if (c) { pull(S.stage, c); c.guard = null; S.enc.push(c); shuffle(S.enc) } }
    }
  }
  function travel2(): Step { return cardModules.travel2(teamAPI, S) }
  function* encounter2(): Step {
    const waiting = () => S.stage.filter(e => e.type === 'Enemy');
    for (let p of order()) {
      let a = waiting(), e = yield* pick(p, 'Hadapi musuh', 'Boleh menarik satu musuh tanpa melihat ancaman.', a.filter(x => x.i !== 94 || a.length === 1), true, x => 'Ambang ' + effectiveCost(x) + ' · ' + atk(x) + ' serang');
      if (e) yield* engage2(e, p)
    }
    if (S.cfg.detail) yield* actions('Periksa ambang', 'Gunakan aksi sebelum musuh mendekat.');
    if (S.q !== 123) {
      let again = true; while (again) {
        again = false;
        for (let p of order()) {
          if (!live(p)) continue;
          let a = waiting().filter(e => effectiveCost(e) <= seat(p).threat).sort((x, y) => effectiveCost(y) - effectiveCost(x));
          if (!a.length) continue;
          let ties = a.filter(e => effectiveCost(e) === effectiveCost(a[0]!));
          let e = ties.length > 1 ? yield* pick(S.first, 'Ambang sama', 'Pemain pertama memilih musuh yang menghadapi ' + label(p) + '.', ties) : a[0]!;
          yield* engage2(e, p); again = true
        }
      }
    }
    if (S.cfg.detail) yield* actions('Sesudah pertemuan', 'Gunakan aksi sebelum pembagian bayangan.')
  }
  function* attack2(e: Unit, list: Unit[],bonus=0): Step {
    for (let h of list) h.t = true;
    if (yield* cardModules.teamValorAttack(teamAPI, S, list, e)) return;
    if (S.cfg.detail) yield* actions('Penyerang dipilih', 'Kalian dapat memperkuat serangan.');
    if (!enemies().includes(e) && !(cavePillar(e) && S.stage.includes(e))) return;
    const attackers=list.filter(h=>S.team.includes(h)),power=strikePower(attackers,e,bonus)
    if (S.cfg.detail) yield* actions('Kekuatan serangan', power + ' serangan telah dihitung. Gunakan aksi sebelum luka.');
    if (!enemies().includes(e) && !(cavePillar(e) && S.stage.includes(e))) return;
    const result=strikeResult(e,power,attackers), n=result.hits
    tell(attackers.map(c => c.name).join(' + ') + ' → ' + e.name + ' · ' + power + ' serangan − ' + result.armor + ' pertahanan' + (result.blocked?' · Luka pertempuran dicegah.':' = '+n+' luka.'), e.i);
    clash(attackers,e,result)
    if (cavePillar(e)) { e.d += n; tell('Cracked Pillar · ' + e.d + ' / 4 luka.', e.i); return }
    if (yield* hurt2(e, n, false, attackers.map(h => h.name).join(' + '))) {
      if (timing13()) yield* attackResponses13(e, attackers);
      else yield* cardModules.teamVictoryEffects(teamAPI, S, attackers);
    }
    if (S.cfg.detail) yield* actions('Sesudah serangan', 'Gunakan aksi setelah menghitung luka.');
  }
  // Shared by the public help panel and the two assistance windows.
  // Preserve table order even when the first-player token has moved.
  function supporters(role: string, actor: Seat, enemy: Unit) {
    if (role === 'ranged' && !S.fight.includes(enemy) && !(cavePillar(enemy) && actor === S.first)) return [];
    return others(actor).map(p => ({
      p, cards: free(p).filter(h => !blocked(h) &&
        (role === 'sentinel' ? [0, 43, D.guard,E.naith].includes(h.i) : ranged(h)))
    })).filter(row => row.cards.length)
  }
  function* attackTurn(p: Seat): Step {
    while (live(p)) {
      let a = legalTargets(p).concat(free(p).some(h => !blocked(h)) ? pillarTargets(p) : []).filter(e => !(e.hitBy || []).includes(p));
      let e = yield* pick(p, 'Pilih musuh', 'Satu serangan biasa per pemain per musuh. Ranged dapat menyerang musuh rekan.', a, true, x => cavePillar(x) ? caveProjection(x) : (who(x) || 'Area ancaman') + ' · ' + def(x) + ' pertahanan · ' + life(x) + ' nyawa'); if (!e) return;
      let list=yield* previewChoice(selectMany(p,'Pilih penyerang',fighters(p,e),'Konfirmasi',s=>{
        const {power,armor}=strikeForecast(s,e)
        return e.name+' · '+power+' serangan melawan '+armor+' pertahanan. Tanpa pilihan untuk kembali.'
      },(h,sel)=>engineCore.contributionAfter(statContext(e),h,'attack',[...sel,h])+' serangan',e),{kind:'attack',enemy:e,seat:p})
      if (!list.length) continue;
      for (const { p: j, cards: b } of supporters('ranged', p, e)) {
        list.push(...yield* previewChoice(selectMany(j, 'Bantu dengan Ranged', b, 'Konfirmasi bantuan', s => label(p) + ' menyerang ' + e.name + ' · ' + projectedStrike([...list,...s],e) + ' serangan bersama. Kosongkan untuk lewat.', (h,sel)=>engineCore.contributionAfter(statContext(e),h,'attack',[...list,...sel,h])+' serangan',e), { kind: 'ranged', enemy: e, seat: p, members: [...list] }))
      }
      (e.hitBy ??= []).push(p); yield* attack2(e, list)
    }
  }
  function* shadow2(p: Seat, e: Unit, defs: Unit[], s: Unit, ctx: AttackContext): Step {
    let i = s.i, t = s.name, u = !defs.some(h => S.team.includes(h));
    cue('shadow', s); tell('Bayangan ' + e.name + ' · ' + t + ' · ' + (s.shadow_summary || 'Tanpa efek.'), i);
    if (!s.shadow_summary) return;
    if (!oathCannotCancel(i, true) && (yield* response2(62, 'Batalkan bayangan ' + t + '?'))) { if (batchRules()) tell('Hasty Stroke membatalkan bayangan ' + t + '.', 62); return }
    yield* teamCards.shadow.run(s.i, teamAPI, { S, s, e, p, i, t, defs, u, ctx });
    yield* cardModules.teamShadowAftermath(teamAPI, p, e);
  }
  function* deal2(e: Unit, p: Seat): Step {
    let s = deal(e); if (!s) return;
    for (let a of mine(p, gear()).filter(a => a.i === 34 && !a.t)) {
      if (yield* yn(p, a.name, 'Lelahkan untuk melihat bayangan ' + e.name + '?')) {
        a.t = true; yield* ask(p, s.name, s.shadow_summary || 'Tidak ada efek bayangan.', [skip('Selesai')]); break
      }
    }
  }
  function* defend(p: Seat, e: Unit, wolf = false, riders: Unit[] = [], extraAttack = false): Step {
    if (!wolf && (!(extraAttack ? enemies() : foes(p)).includes(e) || attackBlock(e, p))) return;
    if (S.sc === 4 && (yield* teamCave.cancelWarg(e, p))) return;
    const ctx: AttackContext = { extra: 0, wolves: [], riders };
    yield* resolveAttack(p, e, wolf, ctx);
    if (batchRules()) {
      yield* afterShadows14(e, ctx, firstChoice, tell, function*() {
        if (!live(p) || !enemies().includes(e) || attackBlock(e, p)) return;
        yield* discardShadows14([e], S.first, ask);
        yield* deal2(e, p); yield* defend(p, e, false, riders, true)
      });
      return
    }
    if (ctx.oathReturn && foes(p).includes(e)) { oathReturn(e); tell(e.name + ' kembali ke area ancaman.', O.speed) }
    if (ctx.oathRepeat && live(p) && foes(p).includes(e) && !attackBlock(e, p)) {
      tell('Goblin Runners · ' + e.name + ' menyerang lagi.', O.runners);
      clearShadows(e);
      yield* deal2(e, p); yield* defend(p, e, false, riders)
    }
    for (const w of ctx.wolves) {
      if (live(p)) {
        S.wolf = w; w.ctrl = p; yield* deal2(w, p);
        yield* defend(p, w, true, riders);
        if (!priorRules() && S.wolf !== w) continue; // Defeated and discarded by hurt2.
        clearShadows(w); S.wolf = null
      }
      w.ctrl = null; if (priorRules()) S.enc.unshift(w); else riders.push(w)
    }
  }
  function* resolveAttack(p: Seat, e: Unit, wolf: boolean, ctx: AttackContext): Step {
    // A Light in the Dark changes engagement, not an attack already in progress.
    let defs: Unit[] = [];
    function valid() {
      if (!live(p)) return false;
      if (wolf) return S.wolf === e;
      if (priorRules()) return foes(p).includes(e) && e.b.feint !== p;
      return enemies().includes(e)
    }
    if (!valid()) return;
    yield* cardModules.teamAttackStart(teamAPI, e, p);
    if (S.cfg.detail && valid()) yield* actions('Musuh menyerang', e.name + ' menyerang ' + label(p) + '. Gunakan aksi sebelum memilih pembela.');
    if (!valid()) return;
    let a = mine(p).filter(h => !blocked(h));
    if (a.length && seat(p).together && !wolf) defs=yield* previewChoice(selectMany(p,'Bertahan bersama',a,'Konfirmasi',ls=>{
      const {power,armor}=defenseResult(e,ls)
      return e.name+' · '+power+' serangan melawan '+armor+' pertahanan.'
    },h=>def(h)+' pertahanan'),{kind:'group',enemy:e,seat:p})
    else if (a.length) {
      let h = yield* previewChoice(pick(p, 'Bertahan', e.name + ' · ' + atk(e) + ' serangan. Lewati untuk meminta Sentinel jika tersedia.', a, true, h => def(h) + ' pertahanan · ' + life(h) + ' nyawa'), { kind: 'defend', enemy: e, seat: p }); if (h) defs.push(h)
    }
    if (!defs.length) for (const { p: j, cards: guardsReady } of supporters('sentinel', p, e)) {
      let h = yield* previewChoice(pick(j, 'Bantu dengan Sentinel', e.name + ' menyerang ' + label(p) + '. Pilih pembela atau teruskan.', guardsReady, true, x => def(x) + ' pertahanan · ' + life(x) + ' nyawa'), { kind: 'sentinel', enemy: e, seat: p }); if (h) { defs.push(h); break }
    }
    for (let h of defs) h.t = true;
    if (defs.length) cue('guard', defs[0]);
    if (yield* cardModules.teamDefenseEffects(teamAPI, defs, e, valid, p)) return;
    if (S.cfg.detail) yield* actions('Sebelum bayangan', 'Gunakan aksi untuk membantu pembela.');
    const seen = new Set<Unit>(), wasBlank = priorRules() && e.sh.some(s => !s.shadow_summary);
    if (batchRules()) yield* shadowSeries14(e, valid, firstChoice, s => shadow2(p, e, defs, s, ctx));
    else while (valid() && e.sh.some(x => !seen.has(x))) { let s = e.sh.find(x => !seen.has(x))!; seen.add(s); yield* shadow2(p, e, defs, s, ctx) }
    if (!valid()) return;
    const current=()=>defenseResult(e,defs,ctx)
    if(S.cfg.detail)yield* actions('Serangan musuh',()=>{
      const {power,armor,hits}=current()
      return e.name+' · '+power+' − '+armor+' = '+hits+' luka.'
    },'Lanjutkan',null,false,()=>defensePreview(e,current()))
    if(!valid())return
    const result=current(),{members:g,hits:n,power,armor}=result
    tell(e.name+' · '+power+' serangan − '+armor+' pertahanan = '+n+' luka.',e.i)
    const h=!n?null:g.length===1?g[0]:yield* previewChoice(pick(p,'Penerima luka',e.name+' · '+n+' luka. '+(!g.length?'Tanpa pembela, semua luka harus diterima satu pahlawan.':''),g.length?g:ownH(p)),defensePreview(e,result,'damage'))
    clash([e],h||g[0],result,g)
    const remaining=h?life(h):0
    if(h){
      const {overkill}=engineCore.woundResult(n,remaining)
      yield* hurt2(h,n,e.i===93, e.name)
      if(e.i===93 && overkill)threat2(p,overkill,e.name)
    }
    if (S.sc === 4) yield* teamCave.after(e, p, ctx, n, remaining, !!h && n >= remaining);
    if (S.cfg.detail) yield* actions('Sesudah luka', 'Gunakan aksi sebelum serangan musuh berakhir.');
    if (valid()) {
      cardModules.teamAttackEnd(teamAPI, S, e, wasBlank);
    }
  }
  function* combat2(): Step {
    const riders: Unit[] = [];
    for (let p of order()) for (let e of foes(p).sort((a, b) => effectiveCost(b) - effectiveCost(a))) yield* deal2(e, p);
    yield* actions('Sebelum serangan', 'Gunakan aksi pertempuran, misalnya Feint untuk melindungi rekan.');
    for (let p of order()) while (live(p)) {
      let a = foes(p).filter(e => !e.done && !attackBlock(e, p)); if (!a.length) break;
      let e = a.length === 1 ? a[0]! : yield* pick(p, 'Urutan serangan', 'Pilih penyerang berikutnya.', a);
      e.done = true; yield* defend(p, e, false, riders)
    }
    yield* actions('Serangan balasan', 'Siapkan penyerang atau kuatkan rekan sebelum menyerang.');
    for (let p of order()) if (live(p)) yield* attackTurn(p);
    function* sniper(e: Unit): Step { for (const p of order()) yield* hurt2(yield* pick(p, e.name, 'Berikan 1 luka pada karaktermu.', mine(p)), 1) }
    if (timing13()) {
      if (batchRules()) yield* discardShadows14([...enemies(), ...riders], S.first, ask);
      else for (const e of enemies()) clearShadows(e);
      if (effects15()) expireBonuses('phase');
      yield* combatEnd13(firstChoice, tell, sniper, reveal2)
    }
    else for (const e of S.stage.filter(by(94))) yield* sniper(e);
    if (!timing13()) for (let e of enemies()) clearShadows(e);
    for (const w of riders) { clean(w); S.enc.unshift(w); tell('Wolf Rider kembali ke atas dek setelah pertempuran.', 92) }
  }
  const firstChoice: Decide = (title: string, desc: string, opts) => ask(S.first, title, desc, opts)
  function* refresh2(): Step {
    for (let h of [...S.team]) if (h.t) {
      let n = count(h, 79) * 2;
      if (n && (h.r < n || !(yield* previewChoice(yn(controllerOf(h), 'Caught in a Web', 'Bayar ' + n + ' bekal ' + h.name + ' agar siap kembali?', 'Bayar'), { panel: 'fixed', card: printedGear(79), host: h, cost: n })))) continue;
      h.r -= n; h.t = false; yield* teamElves.refresh(h)
    }
    gear().forEach(a => a.t = false);
    for (const p of order()) {
      threat2(p, 1, 'Pemulihan', timing13());
      if (S.loc?.i === 103 && seat(p).threat < 50) threat2(p, 1, 'Gladden Fields', timing13())
    }
    if (timing13()) for (const p of order()) if (seat(p).threat >= 50) eliminate(p)
    changeFirst(next(S.first)); tell(label(S.first) + ' menjadi pemain pertama.');
    if (S.cfg.detail || order().some(p=>teamElves.abilities(p).length || seat(p).hand.some(c=>c.i>=E.celeborn && !reason2(p,c)))) yield* actions('Pemulihan', 'Gunakan aksi sebelum ronde selesai.');
    if (!priorRules()) yield* expirePhase2();
    if (effects15()) expireBonuses('round');
    for (let h of [...S.team]) {
      yield* cardModules.teamRoundDeparture(teamAPI, h);
    }
    if (timing13()) yield* roundEnd13(firstChoice, tell, threat2, (h, n, source) => hurt2(h, n, false, source));
    if (S.paths) teamPaths.endRound();
    for (let c of [...active(), ...gear()]) Object.assign(c, { used: false, done: false, rush: 0, support: 0, hitBy: [] });
    S.players.forEach(s => s.eowyn = false); S.allyPlayed = false; S.support = false;
    cue('refresh');
    if (S.cfg.lesson8 && S.round === 1) yield* ask(S.first, "Ronde pertama selesai", "Semua karakter siap kembali. Ancaman tiap pemain naik 1 dan bendera berpindah ke Pemain 2.", [skip("Lanjut bermain bebas")], { mode: "graduated" });
    checkpoint12(null); S.round++; beginRound12(0)
  }
  function opening(config: Config): Step { return cardModules.opening(teamAPI, S, config) }
  const teamElves=cardModules.lorienRules(mirkwoodAPI,{
    players:order,seat,log:tell,pick,yes:yn,ask,draw:draw2,raise:threat2,hit:(c,n,t)=>hurt2(c,n,false,t),
    splash:splash2,heal:heal2,detach:detach2,responses:priority13,attack:attack2,
    enter:(p,c,from,played)=>enter2(p,take(from,c),played?'play':'effect'),leave:(h,back)=>leave2(h,back?'hand':'discard',false,back),
    returned:(p,c)=>cardModules.teamLeaveEffects(teamAPI,S,c,false,false,false,0,p,seat(p)),
    free:(p,x)=>vilya(p,x,x.type==='Ally'?(canEnter(x)?'':'unik'):reason2(p,x,true,true),
      ()=>use2(p,x,true),()=>enter2(p,x),()=>yn(p,'Vilya',x.name+' · Masukkan tanpa biaya? Jika dilewati, kartu masuk ke bawah dek.'))
  });
  const teamDurin = cardModules.durinRules(mirkwoodAPI, {
    seat, log:tell, pick, yes:yn, ask, draw:draw2, raise:threat2, heal:recover, detach:detach2, progress:progress2,
    enter:(p,x,from)=>enter2(p,take(from,x),'effect'), responses:priority13
  });
  const teamPaths = data.paths && pathRules(mirkwoodAPI, {
    players: order, seat, log: tell, pick, yes: yn, choice: (p, title, desc, a, b) => ask(p, title, desc, [choose(a, true), choose(b, false)]), make: piece, attach: attach2, detach: detach2, hit: (c, n, t) => hurt2(c, n, false, t),
    heal: heal2, progress: progress2, draw: draw2, reveal: reveal2, raise: threat2
  });
  const teamCave = data.caves && caveRules(mirkwoodAPI, {
    discarded:teamDurin.discarded,
    mendor: () => mendorResponse(order, m => yn(controllerOf(m), m.name, 'Siapkan Mendor agar setiap pemain menarik 1 kartu?'), draw2),
    players: order, seat, log: tell, pick, yes: yn, choose: (p, title, desc, options) => ask(p, title, desc, options.map(([name, v]) => choose(name, v))),
    attach: attach2, enter: (p, x) => enter2(p, x, 'effect'), leave: h => leave2(h, 'discard'), progress: progress2, reveal: reveal2,
    hit: (h, n, t) => hurt2(h, n, false, t), raise: threat2, finish: win
  });
  const teamOath = data.oath && oathRules(mirkwoodAPI, {
    discarded:teamDurin.discarded,
    players: order, seat, log: tell, pick, yes: yn, engage: engage2, hit: (h, n, t) => hurt2(h, n, false, t),
    discard: h => leave2(h, 'discard'), remove: remove2, advance, progress: progress2,
    enter: (p, x, bin) => enter2(p, take(bin, x), 'effect'), draw: draw2, raise: threat2, reveal: reveal2
  });
  const teamAPI = Object.freeze({
  teamDurin, teamElves, recover, canPlayAlly, phaseRestriction, fighters,
    C, actions, advance, allBins, allies, allows, ask, attach2,
    attachmentForm, attack2, attackBlock, batchRules, by, canPay, card, caveTorchActions,
    choose, cue, deal2, defend, detach2, draw2, effects15, enemies,
    engage2, engineCore, enter2, exhaust2, fateHint, foes, fogEffect, free,
    funds, gandalfTargets, gear, goal, guardResponses13, has, heal2, held,
    heroes, hurt2, label, leave2, legalTargets, live, locations, match,
    mine, modify, oathBlocked, oathDens, objective, options, orc2, order,
    others, ownH, pay2, permanent, pick, piece, player, previewChoice,
    printedGear, priorRules, priority13, progress2, pull, pursuedTargets, questers, rand, take,
    ranged, response2, reveal2, risk, roundEvent12, scenarios, seat, sharedGoblins,
    shuffle, skip, splash2, stageProtected, stopAttack, takeValor, teamCave, teamOath,
    teamPaths, tell, threat2, timing13, tired, toss, trait, unique,
    valorAvailable, win, yn
  });
  function game2(config: Config, detached = false) {
    return runTable(config, {
      init: init2, transition: phase2, opening, order, live,
      resources: function*() {
        for (let p of order()) teamDurin.resource(p);
        for (let p of order()) for (let h of ownH(p)) h.r += 1 + count(h, 134);
        for (let p of order()) draw2(p, 1)
      },
      plan: p => actions('Persiapan', 'Mainkan kartu berpendar atau gunakan kemampuan. Bekal tersisa dibawa ke ronde berikutnya.', 'Selesai persiapan', p, true),
      quest: quest2, travel: travel2, encounter: encounter2, combat: combat2, refresh: refresh2,
      after: {
        0: [function*() { if (S.cfg.detail) yield* actions('Bekal', 'Setiap pahlawan aktif mendapat bekal. Gunakan aksi sebelum persiapan.') }],
        2: [function*() {
          if (S.cfg.detail) yield* actions('Akhir misi', 'Semua pemain boleh menggunakan aksi sebelum perjalanan.');
          S.team.forEach(h => h.q = false)
        }]
      },
      watch: () => teamCave.watch(), paths: teamPaths
    }, detached)
  }
  function score(state = S) {
    return state.players.reduce((n, s) => n + s.threat + sum(s.dead, h => h.threat_cost ?? 0), 0) + sum(heroes(state), h => h.d) + 10 * (state.round - 1) - victory(state)
  }
  function summary(state = S) {
    if (!state.end?.win || !state.cfg.camp) throw Error('Kampanye belum menang.');
    let c = structuredClone(state.cfg.camp), dead = state.players.flatMap(x => x.dead.map(h => h.i));
    c.log.push({ sc: state.sc, round: state.round, dead, stage: state.q, threat: state.players.map(x => x.threat), penalty: c.penalty, heroes: state.cfg.seats.map(x => x.ids), points: score(state) });
    c.fallen.push(...dead); c.items = c.items.filter(([, i]) => !dead.includes(i));
    if (!state.sc) { c.support = true; c.burden = state.q === 121 ? 135 : 136 }
    if (state.sc === 1) {
      const live = heroes(state);
      c.items = live.flatMap(h => h.a.filter(permanent).map((a): [number, number] => [a.i, h.i]));
      let a = live.filter(h => h.d === Math.max(...live.map(x => x.d)));
      c.prison = a[Math.floor(engineCore.nextSeed(state.seed) / 4294967296 * a.length)]!.i
    }
    if (state.paths) { if (darkChapter(c, state.sc)) pathResolution(state, c); else c.paths = structuredClone(state.paths); c.log.at(-1)!.paths = structuredClone(c.paths!) }
    if (state.sc === 2) c.reward = state.team.some(by(131)) || !!state.mendor;
    return c
  }
  return {
    teamAPI, coop: {
      game: game2, seat, mine, ownH, foes, supporters, reason: reason2, order, label, summary, score, live, targets: targets2,
      test: { splash2, priority13, questResponses13, attackResponses13, guardResponses13, firstChoice, init2, opening, enter2, leave2, use2, ability2, attack2, attackTurn, defend, shadow2, encounter2, reveal2, travel2, advance, phase2, quest2, combat2, refresh2, threat2, abilities2, engage2, piece, attach2, detach2, draw2, actions, progress2, hurt2 }
    }
  }
})();
