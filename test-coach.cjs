const fs=require('fs'),assert=require('node:assert/strict');
let mem=new Map,localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i],get length(){return mem.size}};
let stub=()=>({value:'',style:{setProperty(){}},setAttribute(){},classList:{add(){},remove(){},toggle(){}},addEventListener(){},close(){this.open=false},showModal(){this.open=true},toDataURL(){return ''},querySelectorAll(){return []},querySelector(){return null}});
let nodes={},document={body:stub(),documentElement:stub(),querySelector:k=>nodes[k]??=stub(),createElement:stub,querySelectorAll(){return []},addEventListener(){}},window={scrollTo(){},addEventListener(){}},addEventListener=()=>{};
let file=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8'),script=file.split('<script>')[1].split('</script>')[0];
new Function('assert','mem','localStorage','document','window',script.replace("landscape($('#world'))","void 0").replace("landscape(mini,true)","void 0")+`
const state=()=>JSON.stringify([S,P,hist,coHist,...mem]);
const playIndex=k=>action(duoPlaying?'co-do-'+k:'o'+k);
function unlock(){
 if(duoPlaying&&seenBy===null){
  assert(!app.innerHTML.includes('v8-tip'));assert.equal(advice(),null);action('v8-tip');assert(!modal.open);
  action('co-open')
 }
}
function finishLesson(n,on){
 action('v8-home');action(n===1?'v8-practice':'v8-lesson-'+n);
 let i=0;
 while(n===1?hist.length<moves.length:P.mode!=='graduated'){
  assert(++i<80);unlock();assert(!advice());
  action(n===1?'doLesson':'co-do-'+nextLesson().k)
 }
 unlock();
 let html=n===1?modal.innerHTML:app.innerHTML;
 assert(html.includes('Lanjut dengan petunjuk')&&html.includes('Main mandiri'));
 action('v8-continue-'+(on?'on':'off'));unlock();
 assert.equal(S.round,2);assert.equal(coachEnabled12(),on);
 assert.equal(app.innerHTML.includes('data-act="v8-tip"'),on);
 return JSON.stringify([S.team,S.fight,S.stage,S.loc,S.players,S.hand,S.deck,S.seed,S.progress,P,hist,coHist])
}
function inspectTip(){
 const snap=state(),tip=advice();
 const hidden=new Proxy([],{get(){throw Error('Private information read by coach')}});
 const original=[];
 function cover(obj,key){original.push([obj,key,obj[key]]);obj[key]=hidden}
 cover(S,'enc');
 if(S.players)for(const [p,s] of S.players.entries()){
  cover(s,'deck');if(p!==P.p)cover(s,'hand')
 }else cover(S,'deck');
 for(const enemy of enemies())if(enemy.sh.length){
  const shadows=enemy.sh.map(()=>hidden);original.push([enemy,'sh',enemy.sh]);enemy.sh=shadows
 }
 try{assert.deepEqual(advice(),tip);scenarioNotes12()}finally{
  for(const [obj,key,value] of original)obj[key]=value
 }
 assert(tip&&P.opts[tip.k]&&tip.why&&tip.impact,P.title);
 input12('v8-tip');
 assert(modal.open);assert(modal.innerHTML.includes('v8-follow-'+tip.k));
 assert(!/undefined|NaN|object Object/.test(modal.innerHTML),modal.innerHTML);
 input12('close');
 assert(snap===state());return tip
}
for(const n of [1,2,3,4]){
 const free=finishLesson(n,false);
 assert(!advice());
 if(duoPlaying){duoLoad(read8(coopSlot(coConfig)));unlock()}else{const file=JSON.parse(localStorage.getItem(soloSlot(cfg)));start(file.cfg,file.hist,file)}
 assert(!coachEnabled12());
 action('v8-tips-on');assert(coachEnabled12());
 const guided=finishLesson(n,true);assert(free===guided);
 if(n===1){
  const initial=inspectTip();assert.equal(P.opts[initial.k].c.i,19);
  const other=P.opts.findIndex(o=>o.c&&S.hand.includes(o.c)&&o.c.i!==19);
  assert(other>0);{playIndex(other);const changed=inspectTip();assert.notDeepEqual(initial,changed);finishLesson(n,true)}
 }
 let calls=0;
 while(P&&!S.end&&S.round===2){
  assert(++calls<180,'Cycle at '+P.title);unlock();
  const tip=inspectTip();
  const before=(duoPlaying?coHist:hist).length;
  input12('v8-tip');input12('v8-follow-'+tip.k);
  if(modal.open&&modal.innerHTML.includes('commit12-'))input12('commit12-'+tip.k);
  assert.equal((duoPlaying?coHist:hist).length,before+1,P?.title)
 }
 assert.equal(S.round,3);console.log(n,'players',calls,'tips through round two')
}

// Cover all player counts, scenarios, difficulty and action-window settings.
let runs=0,tipTotal=0;
for(const n of [1,2,3,4])for(const sc of [0,1,2,3,4])for(const easy of [true,false])for(const detail of [true,false]){
 const config={seed:760+n*10+sc,d:0,sc,easy,detail,first:0};
 if(n>1)config.seats=Array.from({length:n},(_,i)=>{const ids=[i*3,i*3+1,i*3+2];return {ids,list:buildDeck(ids,sc)}});
 duoPlaying=n>1;inHub=selecting=false;
 if(duoPlaying)coConfig=config;else cfg=config;
 const generator=duoPlaying?coop.game(config):game(config),path=[];
 prefs.forecast=true;
 P=generator.next().value;
 let steps=0;
 while(P&&!S.end){
  assert(++steps<=4000,'Too many choices at '+P.title+' '+[n,sc,easy,detail]);
  seenBy=P.p??null;
  const tip=advice();
  assert(tip&&P.opts[tip.k]&&tip.why&&tip.impact,P.title);
  assert(!/undefined|NaN|object Object/.test(JSON.stringify(tip)),JSON.stringify(tip));
  path.push(tip.k);P=generator.next(tip.k).value;
 }
 assert(S.end);
 const position=()=>JSON.stringify([S,P,roundBooks12.get(S)],(key,value)=>key==='tips12'?undefined:value);
 const expected=position();
 prefs.forecast=false;
 const other={...config,tips12:false};
 if(duoPlaying)coConfig=other;else cfg=other;
 const replay=duoPlaying?coop.game(other):game(other);
 P=replay.next().value;
 for(const k of path){
  seenBy=P.p??null;
  assert(!advice()&&!currentForecast12());assert(P.opts[k]);
  P=replay.next(k).value
 }
 assert(expected===position(),'Different results with help off: '+[n,sc,easy,detail]);
 runs++;tipTotal+=steps
}
// Fixed winning shuffles, with no changes to the deck or control of the draw.
// Resume inside both searches, using the same archive path as the user.
let recovered=0;
function restoreWin(sc,n,easy,seed){
 const config={id:sc+'-'+n,first:0,sc,d:4,easy,seed,detail:false};
 if(n>1)config.seats=[trios[4],trios[5],[3,5,7],[2,8,10]].slice(0,n).map(ids=>({ids,list:buildDeck(ids,sc)}));
 inHub=selecting=false;prefs.forecast=true;
 if(n===1)start(config);else startDuo(config);
 const found=new Set;
 for(let i=0;i<3000&&!S.end;i++){
  if(S.q!==(sc===3?O.raid:B.dark)&&!found.has(S.q)){
   found.add(S.q);
   const key=n===1?soloSlot(cfg):coopSlot(coConfig);
   const before=JSON.stringify([P,S.seed,S.stage,S.fight,S.players||S.hand,S.victory,S.enc,S.q,S.progress]);
   if(n===1){save();resumeStory(read8(key));input12('close')}
   else{duoSave();duoLoad(read8(key));assert.equal(seenBy,null)}
   assert.equal(before,JSON.stringify([P,S.seed,S.stage,S.fight,S.players||S.hand,S.victory,S.enc,S.q,S.progress]));
   recovered++
  }
  seenBy=P.p??null;
  const tip=advice();assert(tip);
  (n===1?hist:coHist).push(tip.k);
  P=(n===1?it:coIt).next(tip.k).value
 }
 assert(S.end?.win&&(sc===3?S.q===O.rear&&S.victory.some(by(O.trail))&&!oathBlocked():S.q===B.keepers&&S.progress>=8&&!enemies().some(by(B.chief))),JSON.stringify([n,easy,seed]));
 assert.equal(found.size,sc===3?2:3)
}
for(const args of [[1,true,1],[1,false,4],[2,true,1],[2,false,20],[3,true,16],[3,false,63],[4,true,131],[4,false,638]])restoreWin(3,...args);
assert.equal(recovered,16);console.log('The Oath · 8 wins with 16 mid-game restores');
restoreWin(4,1,true,415);
assert.equal(recovered,19);console.log('The Caves · solo win with 3 mid-game restores');
assert.equal(runs,80);console.log(runs,'scenarios and settings,',tipTotal,'legal suggestions');
`)(assert,mem,localStorage,document,window)
