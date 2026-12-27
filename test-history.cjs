const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`

// A completed round is immutable while the next one is in progress.
const snap=()=>JSON.stringify([S,P,hist,coHist,[...mem]]);
action('v8-practice');
while(hist.length<moves.length)action('doLesson');
input12('close');
assert.equal(S.round,2);
const ledger=roundBooks12.get(S),m=currentRound12(ledger[0]);
assert.equal(m.progress,2);assert.equal(m.hits,2);assert.equal(m.kills,1);
assert.equal(m.end.players[0].threat,30);
assert.equal(m.end.players[0].resources,2);
assert.equal(ledger.length,2);assert.equal(currentRound12(ledger[1]).end.players[0].resources,5);
const full=JSON.stringify(ledger),before=snap();
action('log');assert(modal.innerHTML.includes('Ringkasan per ronde'));
action('v8-round-1');
assert(modal.innerHTML.includes('Glóin · menerima 2 luka dari Forest Spider'));assert(modal.innerHTML.includes('respons luka memberi 2 bekal'));assert(modal.innerHTML.includes('Forest Spider · dikalahkan'));
assert(modal.innerHTML.includes('Pemulihan · ancaman +1'));
assert(modal.innerHTML.includes('7 tekad − 5 ancaman'));
action('v8-round-2');input12('close');assert(before===snap());
action('v8-files');action('v8-load-'+saveRows.findIndex(f=>f.cfg?.lesson));
assert.equal(full,JSON.stringify(roundBooks12.get(S)));assert(modal.innerHTML.includes('Permainan dimuat'));
assert(modal.innerHTML.includes(P.title)&&modal.innerHTML.includes('Ronde 2'));
action('v8-backtable');assert(!modal.open);
action('undo');assert.equal(roundBooks12.get(S).length,1);assert(!roundBooks12.get(S)[0].end);
action('v8-practice');for(let i=0;i<8;i++)action('doLesson');
let file=read8(soloSlot(cfg));delete file.rules;resumeStory(file);
assert(modal.innerHTML.includes('Aturan lama'));assert(modal.innerHTML.includes('Sudah dipilih · Aragorn'));
action('v8-backtable');
for(const n of [2,3,4]){
 action('v8-lesson-'+n);
 while(P.mode!=='graduated'){
  if(seenBy===null)action('co-open');
  action('co-do-'+nextLesson().k)
 }
 if(seenBy===null)action('co-open');
 action('v8-continue-on');if(seenBy===null)action('co-open');
 const original=JSON.stringify(roundBooks12.get(S));
 const old=snap();
 action('co-log');assert(modal.innerHTML.includes('Ringkasan per ronde'));
 input12('v8-round-1');
 assert(modal.innerHTML.includes('P2 · Pemulihan · ancaman +1'));
 assert(modal.innerHTML.includes('Aragorn · menerima 1 luka'));assert(modal.innerHTML.includes('Pemain pertama P1 → P2'));
 assert(!/undefined|NaN|object Object/.test(modal.innerHTML));
 input12('close');assert(old===snap());
 duoLoad(read8(coopSlot(coConfig)));assert.equal(seenBy,null);
 assert(app.innerHTML.includes('Permainan dimuat'));assert(!app.innerHTML.includes('Menunggu keputusan'));
 input12('v8-round-1');assert(!modal.open);
 assert.equal(original,JSON.stringify(roundBooks12.get(S)));
 action('co-open');assert(app.innerHTML.includes('Menunggu keputusan'));
 for(const player of S.players)player.hand.forEach(c=>c.name='PRIVATE_'+c.u);
 S.log=[];input12('v8-round-1');assert(!modal.innerHTML.includes('PRIVATE_'));assert(modal.innerHTML.includes('Forest Spider'));
 input12('close')
}
console.log('Round summaries, reload, undo, privacy and legacy markers passed')
`)(assert,mem,localStorage,document,window)
