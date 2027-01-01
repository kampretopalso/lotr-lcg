const fs = require('node:fs');
const assert = require('node:assert/strict');
const script = fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8').split('<script>')[1].split('</script>')[0];
const noop=()=>{};
const node=()=>({style:{setProperty:noop},classList:{remove:noop,add:noop,toggle:noop},
  querySelector:()=>null,querySelectorAll:()=>[],setAttribute:noop,addEventListener:noop,
  showModal:noop,close:noop});
function run(src,tests) {
  const doc={body:node(),documentElement:node(),querySelector:node,addEventListener:noop};
  new Function('assert','document','window','localStorage',src+'\n;('+tests.toString()+')()')(
    assert,doc,{scrollTo:noop,addEventListener:noop},{getItem:()=>null});
}

run(script,function(){
  const catalog=library132,byId=id=>catalog.byPrint.get(id);
  assert.equal(catalog.products.length,15);
  assert.equal(catalog.byPrint.size,1193);
  assert.equal(catalog.byRuntime.size,251);
  assert(!catalog.byRuntime.has(138));
  assert.equal(catalog.entries.reduce((v,c)=>v+c.quantity,0),2515);
  assert.equal(new Set(catalog.entries.map(c=>c.type)).size,16);
  assert.deepEqual(catalog.products.map(p=>p.cards.length),[138,51,31,31,34,32,75,39,175,75,79,156,162,75,40]);
  assert.deepEqual(heroIds,[...trios.slice(0,4).flat(),190,191,192,214,221,222,223,251]);
  assert.equal(byId('MEC101-050').runtime,64);
  assert.equal(byId('MEC102-001').runtime,O.raid);
  for(const [i,entry] of catalog.byRuntime) {
    assert.equal(engineCore.printingId(C[i]),entry.printId);
    assert.equal(entry.runtime,i);
    assert.equal(entry.quantity,C[i].copies);
    assert(['MEC101','MEC102','MEC103','MEC104'].includes(entry.product));
  }
  for(const [i,base] of Object.entries(reprints)){
    assert.equal(catalog.byRuntime.get(Number(i)).version,catalog.byRuntime.get(base).version);
  }
  const reprint=byId('MEC104-019');
  assert.equal(reprint.version,'MEC101-050');
  assert.equal(reprint.runtime,239);
  assert.equal(catalog.copies(reprint),7);
  assert.equal(catalog.copies(reprint,new Set(['MEC104','MEC106'])),4);
  assert.equal(catalog.copies(reprint,new Set()),0);
  const gloin=byId('MEC101-003'),ally=byId('MEC103-011');
  assert(!engineCore.canEnterUnique(ally,[gloin]));
  assert(!engineCore.canEnterUnique(gloin,[ally]));
  assert.equal(catalog.related(gloin).length,2);
  assert.notEqual(gloin.version,ally.version);
  assert.equal(byId('MEC108-158a').number,'158a');
  assert(byId('MEC108-158b'));
  for(const [code,number] of [['MEC111','172'],['MEC113','1']]){
    const rows=catalog.entries.filter(c=>c.product===code&&c.number===number);
    assert.equal(rows.length,2);
    assert.notEqual(rows[0].printId,rows[1].printId);
    assert.notEqual(rows[0].version,rows[1].version);
  }
  assert.throws(()=>validateHeroes([0,1,252]));
  assert(jHero(190)&&!jHero(252)&&!jHero('0')&&!jHero(12));
  assert.throws(()=>deckStatus([0,1,2],[190]));
  gallery();
  galleryState.type='Hero';
  assert.equal(galleryCards().length,73);
  assert.equal(new Set(galleryCards().map(c=>c.identity)).size,58);
  galleryState.status='preview';
  assert.equal(galleryCards().length,53);
  galleryState.status='';galleryState.query='dain ironfoot';
  const [a,b]=galleryCards();
  assert.equal(a.identity,b.identity);
  assert.notEqual(a.version,b.version);
  assert.deepEqual([a.sphere,b.sphere],['Leadership','Spirit']);
  galleryState.product='MEC114';
  galleryState.sphere='Spirit';
  assert.deepEqual(galleryCards().map(c=>c.printId),['MEC114-006']);
  showPrinting(b.printId);
  assert(modal.innerHTML.includes('MEC103-001')&&modal.innerHTML.includes('Pratinjau'));
  gallery();
  for(const c of catalog.entries) {
    showPrinting(c.printId);
    assert(modal.innerHTML.includes(c.printId),c.printId);
    assert(!/undefined|NaN/.test(modal.innerHTML),c.printId);
  }
  console.log('15 products, 1,193 detailed printings, 73 heroes, stock and stable runtime mapping passed');
});

// Only this isolated test game enables a second Dáin. Their indices
// are deliberately far outside 0..11. No preview card is enabled in the build.
const demo = `for(const printId of ['MEC114-006']){
  const r=data.catalog.flatMap(p=>p.cards).find(c=>c.printId===printId);
  C.push({...C[0],name:r.name,sphere:r.sphere,id:printId,source:{number:printId,name:r.name}});
}`;
run(script.replace(/const\s+pool132\s*=/,demo+'\n$&'),function(){
  assert.deepEqual(heroIds.slice(-1),[252]);
  assert.equal(packOf(252),undefined);
  assert.equal(soloStarters.forCard(252),undefined);
  assert.equal(starterPool.available(252,{lorien:false}),true);
  assert.equal(starterPool.available(253,{lorien:true}),false);
  validateHeroes([0,1,190]);
  assert.throws(()=>validateHeroes([0,190,252]));
  assert(jHero(190)&&jHero(252));
  buildState={ids:[]};
  assert(heroesPage().includes('take190')&&heroesPage().includes('take252'));
  const camp={fallen:[0]};
  assert(eligible({ids:[null,1,2],base:[0,1,2],camp,fallback:[]},0).includes(190));
  lobby={camp,seats:[{ids:[1,2,190]},{ids:[3,4,5]}]};
  assert(!legalHero(1,0,252));
  assert(!legalHero(1,0,0));
  lobby.seats[0].ids=[1,2,6];
  assert(legalHero(1,0,190));
  lobby.camp.fallen=[190];
  assert(!legalHero(1,0,252));
  assert(!legalHero(1,0,500));
  console.log('Non-contiguous hero IDs, shared uniqueness, fallen heroes and replacements passed');
});
