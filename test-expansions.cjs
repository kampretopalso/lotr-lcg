const assert = require('node:assert/strict');
const inventory = require('./expansions/inventory.json');
const count = (rows, key) => rows.reduce((n, row) => n + row[key], 0);
const all = Object.values(inventory).flatMap(p => p.cards);
assert.equal(all.length, 179);
assert.equal(count(all, 'quantity'), 408);
assert.equal(all.filter(c => c.review).length, 8);
assert.equal(new Set(all.map(c => c.id)).size, all.length);
for (const [product, pack] of Object.entries(inventory)) {
  pack.cards.forEach((c,i) => assert.equal(c.id, product+'-'+String(i+1).padStart(3,'0')));
}
for (const [code, size, heroes, allies, attachments, events] of [
  [103,31,'Dáin Ironfoot|Ori|Bifur',25,13,12],
  [104,31,'Celeborn|Galadriel|Haldir of Lórien',27,10,13],
  [105,34,'Boromir|Prince Imrahil|Mablung',26,12,12],
  [106,32,'Éomer|Hirgon|Lothíriel',27,9,14],
]) {
  const {cards} = inventory['MEC'+code];
  assert.equal(cards.length, size);
  assert.equal(count(cards, 'quantity'), 82);
  for (const c of cards) assert(Number.isInteger(c.starter) && c.starter >= 0 && c.starter <= Math.min(c.quantity,3));
  assert.equal(cards.filter(c => c.type==='Hero' && c.starter).map(c => c.title).join('|'),heroes);
  const groups = ['Hero','Ally','Attachment','Event'].map(t => count(cards.filter(c => c.type===t),'starter'));
  assert.deepEqual(groups,[3,allies,attachments,events]);
  assert.equal(count(cards,'starter'),53);
}
assert.deepEqual(inventory.MEC105.cards.filter(c => c.title==='Faramir' && c.unique).map(c => c.type),['Ally','Hero']);
const {cards} = inventory.MEC102;
assert.equal(cards.length,51);
assert.equal(count(cards,'quantity'),80);
assert.equal(count(cards.filter(c => c.pool==='campaign'),'quantity'),17);
cards.forEach((c,i) => assert.equal(c.pool,i<7?'quest':i<40?'encounter':'campaign'));
assert.deepEqual(cards.flatMap((c,i) => c.easy===0?[i+1]:[]),[8,11,18,21,24,30,34,40]);
for (const [set, stages, normal, easy] of [['The Oath',3,33,25],['The Caves of Nibin-Dûm',4,36,28]]) {
  const encounter = cards.filter(c => c.pool==='encounter' && (c.set===set || c.set==='The Goblins'));
  assert.equal(cards.filter(c => c.pool==='quest' && c.set===set).length,stages);
  assert.equal(count(encounter,'quantity'),normal);
  assert.equal(count(encounter,'easy'),easy);
}
console.log('OK · 179 cetakan, 408 salinan, 4 dek awal, 2 skenario sebelum persiapan dan 17 kartu kampanye terpisah.');
