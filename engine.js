
'use strict';
const C=data.cards, scenarios=Object.keys(data.meta.encounter_decks);
C.push({name:'Orc Guard',type:'Enemy',traits:['Orc'],attack:1,defense:1,hit_points:1,threat:0,engagement_cost:0,effect_summary:'Penjaga dari atas dek pemain.'});
// Keep every original array index, including the synthetic Orc Guard at 138.
const O={raid:139,forest:140,rear:141,spiders:142,great:143,eaves:144,grove:145,gate:146,den:147,trail:148,camp:149,speed:151,troop:153,runners:155,scavengers:156,wargs:157,upon:158,eyes:159,arrows:160};
const oathReprints={150:83,152:79,154:94};
if(data.oath){
 C.push(...data.oath);scenarios.push('The Oath');
 data.meta.encounter_decks['The Oath']={sets:['The Oath','The Goblins'],copies_normal:33}
}
// MEC102 #4–7 and #27–40 follow The Oath. The Goblins (#19–26) are shared.
const B={dark:161,surprise:162,chasm:163,keepers:164,chief:165,pillar:166,torch:167,troll:168,warg:169,tunnels:170,passage:171,paths:172,mine:173,dungeon:174,stairs:175,ruin:176,lost:177,eyes:178};
if(data.caves){
 if(C.length!==B.dark||data.caves.length!==18)throw Error('Urutan kartu MEC102 tidak sesuai.');
 C.push(...data.caves);scenarios.push(C[B.dark].scenario);
 data.meta.encounter_decks[scenarios[4]]={sets:[scenarios[4],'The Goblins'],copies_normal:36}
}
const M={stalk:179,shiny:180,guilt:181,lore:182,tactics:183,spirit:184,lead:185,adapt:[182,183,184,185],waste:186,ranger:187,oath:188,caves:189};
if(data.paths){
 if(C.length!==M.stalk||data.paths.length!==11)throw Error('Data kampanye MEC102 tidak lengkap.');
 C.push(...data.paths)
}
// Keep the executable array separate from the full print catalogue. Never
// append preview-only cards here: numeric IDs are part of old saves.
const pool132=engineCore.activePool(C);
const heroIds=pool132.heroes;
const chapterNo=(camp,sc)=>sc-(camp?.mini?3:0)+1;
const campaignEnd=camp=>camp?.mini||camp?.full?5:3;
const campaignLength=camp=>camp?.mini?2:campaignEnd(camp);
const darkChapter=(camp,sc)=>sc>=3&&campaignEnd(camp)===5;
const campaignCards=camp=>camp.mini?[M.oath,M.caves]:camp.full?[128,129,130,M.oath,M.caves]:[128,129,130];
function requirePaths(camp,sc){
 if(!darkChapter(camp,sc)||camp.log?.length!==chapterNo(camp,sc)-1||
    camp.log.some((row,j)=>row.sc!==j+(camp.mini?3:0))||camp.mini&&camp.full)
  throw Error('Urutan jurnal tidak sesuai. Selesaikan bab sebelumnya dahulu.');
 if(camp.full&&(![135,136].includes(camp.burden)||!camp.support))throw Error('Catatan bantuan atau beban inti tidak lengkap.');
}
const withMendor=camp=>!!(camp.reward||camp.legacy||camp.legacyFrom&&camp.legacy!==false);
function* mendorResponse(players,ask,drawCard){
 const m=S.team.find(by(131));
 if(m?.t&&(yield* ask(m))) {
  m.t=false;
  for(const p of players())drawCard(p,1)
 }
}
const campaignCard=sc=>sc===3?M.oath:sc===4?M.caves:128+sc;
function prepareCaves(){
 if(S.campaign)requirePaths(S.cfg.camp,S.sc);
 for(const i of [B.chief,B.pillar,B.torch])S.enc.splice(S.enc.findIndex(by(i)),1);
 S.cave={placed:0,round:1}
}
const caveStage=()=>S?.sc===4?S.q-B.dark+1:0;
const caveTorch=()=>gear().find(by(B.torch));
const caveDark=()=>locations().filter(c=>trait(c,'Dark'));
const caveTorchActions=p=>S.sc===4&&caveDark().length?gear().filter(c=>c.i===B.torch&&!c.t&&(!S.players||c.ctrl===p)):[];
const cavePillar=c=>c?.i===B.pillar;
const pillarTargets=p=>S.q===B.chasm&&S.phase===5&&(!S.players||p===S.first)?S.stage.filter(c=>cavePillar(c)&&c.d<4):[];
function allows(c,action,source='framework'){
 const vulnerable=S?.q===B.keepers&&S.progress>=8;
 return engineCore.permits(engineCore.restrictions(c,vulnerable),action,source)
}
function attackBlock(e,player=e.ctrl){
 if(!allows(e,'attack'))return 'Forest Snare';
 if(S.players?e.b.feint!=null&&e.b.feint===player:e.b.feint)return e.b.blockSource||'Feint';
 return S.spears&&S.fight.includes(e)?'Thicket of Spears':''
}
function stopAttack(e,p,id){
 e.b.feint=p;
 if(effects15())e.b.blockSource=C[id].name
}
const caveChiefSafe=c=>c.i===B.chief&&!allows(c,'damage');
const attackHits=(e,power)=>allows(e,'combatDamage')?netHits(power,def(e)):0;
const effectiveCost=e=>S?.q===B.surprise&&S.phase===4&&e.type==='Enemy'?0:e.engagement_cost;
const caveStageCap=()=>S.sc===4&&S.stage.some(by(B.mine))?Math.max(0,4-(S.cave.round===S.round?S.cave.placed:0)):Infinity;
const allowedProgress=n=>takesProgress()?Math.min(Math.max(0,n),caveStageCap()):0;
function countCaveProgress(n){
 if(S.sc!==4)return;
 if(S.cave.round!==S.round){S.cave.placed=0;S.cave.round=S.round}
 S.cave.placed+=n
}
function stageProtected(c){
 return (c.i===B.stairs||c.i===B.pillar)&&S.stage.includes(c)
}
function caveProjection(c){
 if(!cavePillar(c))return life(c)+' nyawa · '+def(c)+' pertahanan';
 return c.d+' / 4 luka · '+def(c)+' pertahanan'
}
function prepareOath(){
 if(S.campaign)requirePaths(S.cfg.camp,S.sc);
 S.stage.push(pull(S.enc,S.enc.find(by(O.eaves))));
 S.oathTroop=pull(S.enc,S.enc.find(by(O.troop)));
}
function oathMine(p,list){return S.players?list.filter(h=>h.ctrl===p):list}
function oathReturn(e){
 if(pull(S.fight,e)){e.eng=false;if(S.players)e.ctrl=null;S.stage.push(e)}
}
function oathBlocked(){
 if(S.q===O.forest&&!S.victory.some(by(O.trail)))return 'Jelajahi Goblin Trail hingga masuk area kemenangan.';
 if(S.q===O.rear&&enemies().some(by(O.troop)))return 'Kalahkan Goblin Troop untuk menuntaskan misi.';
 return ''
}
function oathDens(){
 return S.sc===3&&S.phase===2&&[...S.enc,...S.ed].some(c=>trait(c,'Spider'))?locations().filter(by(O.den)):[]
}
const oathCannotCancel=(i,shadow=false)=>!engineCore.canCancel(i,shadow&&effects15(),S.loc?.i);
// The Goblins encounter set is shared by both adventures. Pre-fix cave
// saves replay their original encounter sequence until a retry.
function sharedGoblins(){return S?.sc===3||S?.sc===4&&!oldCaves.has(S.cfg)}
function statContext(target,defenders){
 return {stage:S?.stage||[],fight:S?.fight||[],team:S?.team||[],caveStage:caveStage(),goblins:sharedGoblins(),
  modern:effects15(),fog:S?.fog||0,target,defenders}
}
function statDetails(c,stat,target,defenders){return engineCore.statistic(c,stat,statContext(target,defenders))}
function troopBonus(c){return engineCore.troopBonus(c,statContext())}
function spiderBonus(c,defenders=[]){return engineCore.spiderBonus(c,statContext(undefined,defenders))}
const decks=['Leadership','Tactics','Spirit','Lore','Leadership & Spirit','Lore & Tactics'],
trios=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[0,1,6],[11,9,4]],
plans=[{72:3,13:2,12:3,17:2,16:2,15:3,14:2,58:2,59:2,57:3,26:2,24:3,25:3,64:3,67:2,65:2,60:2,20:3,19:3,71:3},
{72:3,31:3,29:3,27:3,28:3,30:3,43:3,42:3,38:3,39:3,46:3,48:3,49:3,32:2,33:3,56:3,53:3}],
phases=engineCore.phases,
types={Hero:'Pahlawan',Ally:'Sekutu',Attachment:'Perlengkapan',Enemy:'Musuh',Location:'Lokasi',Event:'Peristiwa',Quest:'Misi',Treachery:'Muslihat',Objective:'Objektif','Objective-Ally':'Sekutu'};
function deckList(d){
 return C.flatMap((c,i)=>Array(d<4?i===72?2:c.category==='player'&&c.sphere===decks[d]?3:0:plans[d-4][i]||0).fill(i))
}

// Hero IDs index the Revised Core Set. The game stores the exact deck before shuffling.
const groupIds=ids=>[...new Set(ids.map(i=>decks.indexOf(C[i].sphere)))].sort((a,b)=>a-b);
function validateHeroes(ids){
 if(!Array.isArray(ids)||ids.length!==3||!pool132.distinct(ids))throw Error('Pilih tiga pahlawan berbeda.');
}
function presetFor(ids){return trios.findIndex(t=>t.every(h=>ids.includes(h))&&ids.length===3)}
const heroSet=cfg=>cfg.camp?.heroes||cfg.party||trios[cfg.d];
function listFor(cfg){return cfg.list||deckList(cfg.d)}
const availableCards=pool132.players;
const directMatch=(ids,i)=>C[i].sphere==='Neutral'||ids.some(h=>C[h].sphere===C[i].sphere);
function deckStatus(ids,list){
 validateHeroes(ids);
 if(!Array.isArray(list)||list.length>availableCards.length*3)throw Error('Daftar kartu tidak valid.');
 const counts=new Map(),stock=new Map(),outside=new Set();
 for(let i of list){
 if(!Number.isInteger(i)||C[i]?.category!=='player')throw Error('Hanya kartu pemain yang dapat masuk ke dek.');
 let c=C[i],title=engineCore.titleKey(c.name),n=(counts.get(title)||0)+1;
 if(n>3)throw Error('Maksimal 3 salinan '+c.name+'.');
 const used=(stock.get(i)||0)+1;
 if(used>c.copies)throw Error('Stok cetakan '+c.name+' tidak cukup.');
 stock.set(i,used);counts.set(title,n);
 if(!directMatch(ids,i))outside.add(i);
 }
 let p=presetFor(ids),starter=p>=0&&p<4&&list.length===47&&String([...list].sort())===String(deckList(p).sort()),ready=starter||list.length>=50;
 return {ready,starter,outside:[...outside],message:starter?'Dek pemula asli · siap':ready?'Siap dimainkan':'Kurang '+(50-list.length)+' kartu'}
}

function deckTitle(cfg){
 if(cfg.build==='custom')return 'Dek sendiri · '+cfg.list.length+' kartu';
 if(!cfg.party)return decks[cfg.d];
 let groups=groupIds(heroSet(cfg));
 return groups.length===1?decks[groups[0]]+' · Pemula':cfg.build==='preset'?decks[cfg.d]:'Otomatis · '+groups.length+' bidang'
}
function verifyDeck(ids,list){
 validateHeroes(ids);
 let groups=groupIds(ids),allowed=groups.map(x=>decks[x]),counts={};
 if(groups.length===1){
 let base=deckList(groups[0]);
 if(String([...list].sort())!==String(base.sort()))throw Error('Susunan dek pemula tidak sesuai.');
 }else if(list.length!==50)throw Error('Dek campuran harus memuat 50 kartu.');
 for(let id of list){
 let c=C[id];
 if(!Number.isInteger(id)||c?.category!=='player'||!(allowed.includes(c.sphere)||c.sphere==='Neutral'))throw Error('Kartu tidak cocok dengan bidang hero.');
 counts[c.name]=(counts[c.name]||0)+1;
 if(counts[c.name]>Math.min(c.copies,3))throw Error('Terlalu banyak salinan '+c.name);
 }
}
function buildDeck(ids,sc=0,style='auto'){
 validateHeroes(ids);
 let groups=groupIds(ids),preset=presetFor(ids);
 if(groups.length===1)return deckList(groups[0]);
 if(style==='preset'&&preset>=0)return deckList(preset);
 // 47 cards split by resource production plus three neutral copies of Gandalf.
 let result=[72,72,72],mix=groups.map(g=>ids.filter(i=>C[i].sphere===decks[g]).length);
 let quotas=mix.map(n=>Math.floor(47*n/3));
 const leverage=g=>ids.reduce((v,h)=>v+(C[h].sphere===decks[g]?C[h].threat_cost:0),0);
 let rank=groups.map((g,j)=>j).sort((a,b)=>mix[b]-mix[a]||leverage(groups[b])-leverage(groups[a]));
 for(let i=0,missing=47-quotas.reduce((a,b)=>a+b,0);i<missing;i++)quotas[rank[i]]++;
 let hasDwarf=ids.some(h=>C[h].traits.includes('Dwarf'));
 const priority={
  12:9,13:10,14:3,15:12,16:6,17:6,18:0,19:15,20:9,21:8,22:5,23:6,24:14,25:8,26:4,
  27:7,28:9,29:8,30:8,31:9,32:9,33:9,34:2,35:6,36:8,37:6,38:6,39:7,40:1,41:1,
  42:10,43:12,44:8,45:3,46:9,47:4,48:15,49:8,51:7,52:2,53:10,54:5,55:7,56:6,
  57:8,58:10,59:11,60:11,61:8,62:10,63:1,64:14,65:6,66:5,67:8,68:1,69:8,70:5,71:14
 };
 let bump=(id,n)=>priority[id]+=n;
 if(ids.includes(0)){bump(20,9);bump(19,2)}
 if(ids.includes(1))bump(20,3);
 if(ids.includes(2))bump(19,2);
 if(ids.includes(3)){bump(54,12);bump(49,3)}
 if(hasDwarf)bump(55,7);
 if(ids.includes(4)){bump(53,7);bump(47,4)}
 if(ids.includes(5))bump(53,3);
 if(ids.includes(6)){bump(65,4);bump(67,4)}
 if(ids.includes(7))bump(71,4);
 if(ids.includes(8))bump(71,4);
 if(ids.includes(9)){bump(33,6);bump(29,-3)}
 if(ids.includes(10))bump(35,-3);
 if(ids.includes(11)){bump(31,-3);bump(33,4)}
 if(sc===0||sc===3||sc===4){bump(39,3);bump(59,4);bump(61,3);bump(17,2)}
 if(sc===1){bump(32,10);bump(60,5);bump(48,6);bump(38,4)}
 if(sc===2){bump(30,2);bump(64,4);bump(62,6);bump(36,4);bump(46,4);bump(21,3)}
 if(ids.reduce((n,i)=>n+C[i].willpower,0)<5)for(let i of [13,20,33,69,59,39,38])bump(i,4);
 for(let j=0;j<groups.length;j++){
 let g=groups[j],quota=quotas[j],supply=mix[j];
 let pool=[];
 for(const i of availableCards){
 let c=C[i];if(c.sphere!==decks[g]||i===50||i===18&&!hasDwarf||i===47&&!ids.includes(4))continue;
 let value=(priority[i]??0)-Math.max(0,(c.cost==='X'?2:c.cost)-supply)*1.6;
 for(let k=0;k<3;k++)pool.push({id:i,type:c.type,value:value+(i===54&&k===0&&ids.includes(3)?6:0)-k*1.45-(k===2&&c.unique?3:0)});
 }
 pool.sort((a,b)=>b.value-a.value||a.id-b.id);
 let all=pool.filter(x=>x.type==='Ally'),others=pool.filter(x=>x.type!=='Ally');
 const desired=Math.round(quota*(style==='allies'?.61:.44));
 const n=Math.min(all.length,desired);
 let chosen=all.slice(0,n).concat(others.slice(0,quota-n));
 result.push(...chosen.map(x=>x.id))
 }
 verifyDeck(ids,result);
 return result.sort((a,b)=>a-b)
}
function setupRoster(config){
 if(config.build==='custom'){
 let ids=heroSet(config),status=deckStatus(ids,config.list),p=presetFor(ids);
 if(!status.ready)throw Error(status.message);
 return {...config,d:p>=0?p:groupIds(ids)[0],party:[...ids],list:[...config.list]}
 }
 const ids=heroSet(config);validateHeroes(ids);
 if(config.party){
 let style=config.build||'auto',p=presetFor(ids);
 if(style==='preset'&&p<0)style='auto';
 config={...config,d:p>=0?p:groupIds(ids)[0],party:[...ids],build:style,list:buildDeck(ids,config.sc,style)};
 verifyDeck(ids,config.list)
 }
 return config
}



let S;
// Old saves contain option indices, not card IDs. Keep their choice layout
// for the current scenario only. New chapters and retries use the new rules.
const effectSessions=new WeakSet(),effects15=()=>effectSessions.has(S?.cfg);
const priorSessions=new WeakSet(),oldCaves=new WeakSet(),currentTiming=new WeakSet(),batchTiming=new WeakSet();
// The public v1.3 build uses replay schema 14. Schema 13 was the earlier preview.
const batchRules=()=>batchTiming.has(S.cfg);
function rulesFor(config){
 if(effectSessions.has(config))return 15;
 if(batchTiming.has(config))return 14;
 if(currentTiming.has(config))return 13;
 if(priorSessions.has(config))return undefined;
 return config.sc===4&&!oldCaves.has(config)?12:11
}
// Only schedule effects present at the triggering instant. Each resolves fully
// (including nested prompts) before the next player can pick another effect.
const timing13=()=>currentTiming.has(S.cfg);
function* forced13(title,pending,decide,log){
 yield* engineCore.forced(pending,function*(active){
  if(active.every(t=>t.label===active[0].label))return active[0];
  const k=yield* decide(title,'Pemain pertama memilih urutan. Semua efek wajib diselesaikan.',active.map((r,i)=>opt(r.label,i,null,r.text)));
  return active[k]
 },function*(task){
  log('Wajib · '+task.label+' · '+task.text,task.id);
  yield* task.run()
 })
}
function* combatEnd13(decide,log,snipe,revealCard){
 const events=[];
 for(const e of S.stage.filter(by(94)))events.push({id:94,label:e.name,text:'Tiap pemain memberi 1 luka kepada satu karakternya.',run:()=>snipe(e)});
 if(S.sc===4)for(const h of heroes().filter(h=>h.t&&has(h,B.eyes))){
  events.push({id:B.eyes,label:C[B.eyes].name+' · '+h.name,text:'Pahlawan lelah saat pertempuran berakhir. Buka 1 kartu.',run:()=>revealCard()})
 }
 yield* forced13('Akhir pertempuran',events,decide,log)
}
function* roundEnd13(decide,log,raise,hit){
 const events=[];
 for(const h of heroes())for(const a of h.a.filter(x=>[116,117,M.guilt].includes(x.i))){
  const p=h.ctrl??0,wound=a.i===117;
  events.push({id:a.i,label:a.name+' · '+h.name,text:wound?'Berikan 1 luka.':'Naikkan ancaman pengendali sebanyak 2.',run:function*(){
   if(wound){if(S.team.includes(h))yield* hit(h,1,a.name)}
   else raise(p,2,a.name)
  }})
 }
 yield* forced13('Efek akhir ronde',events,decide,log)
}
function* soloSniper13(e){
 yield* caused(e.i,damage(yield* pick(e.name,'Pilih karakter untuk menerima 1 luka.',S.team),1))
}

function priorRules(){return priorSessions.has(S.cfg)}
function markSession(config,file){
 const fresh=!file&&!config.lesson&&!config.lesson8;
 if(fresh||file?.rules===15)effectSessions.add(config);else effectSessions.delete(config);
 if(effectSessions.has(config)||file?.rules===14)batchTiming.add(config);else batchTiming.delete(config);
 if(batchTiming.has(config)||file?.rules===13)currentTiming.add(config);
 else currentTiming.delete(config);
 if(config.sc===4&&file&&![12,13,14,15].includes(file.rules))oldCaves.add(config);
 else oldCaves.delete(config);
 if(file&&![11,12,13,14,15].includes(file.rules))priorSessions.add(config);
 else priorSessions.delete(config)
}
// A renderer can subscribe for the duration of one user decision. Never store
// transient effects in S, or consume any of the seeded card shuffle sequence.
let sceneListener=null;
function cue(kind,c,amount=0){
 if(sceneListener)sceneListener({kind,card:publicFace(c),amount})
}
function publicFace(c){
 if(!c)return null;
 return {i:c.i??C.indexOf(c),u:c.u,name:c.name,type:c.type,seat:c.ctrl,hp:c.hit_points?(c.a?life(c):c.hit_points):null}
}
function clash(attackers,target,power,armor,guards=[]){
 if(!sceneListener||!target)return;
 const offense=target.type==='Enemy'||cavePillar(target);
 sceneListener({kind:offense?'strike':'defend',sources:attackers.map(publicFace),guards:guards.map(publicFace),
 card:publicFace(target),power,armor,amount:offense?attackHits(target,power):netHits(power,armor),bow:offense&&attackers.some(ranged)})
}

// Snapshots cover public values only. The action history replays the same explanations on load.
const triggerType=i=>[0,1,2,4,7,14,15,17,18,25,28,30,34,43,51,53,56,58,59,61,62,64,72,77,90,91,131,133].includes(i)?'Respons':
 [5,3,8,32,86,94,103,115,134].includes(i)?'Berkelanjutan':
 [74,81,82,87,95,96,98,100,104,108,109,114,116,117,135,137].includes(i)?'Wajib':
 [73,75,78,79,80,83,84,89,97,101,105,106,107,111,112,136].includes(i)?'Saat dibuka':
 [12,16,42,44].includes(i)?'Karakter':C[i]?.type==='Attachment'?'Perlengkapan':i>=73&&i<=130?'Aturan':'Aksi';
function viewStats(c){
 let z={};
 if(S.team.includes(c)||c.type==='Enemy'){
 if(S.team.includes(c)){z['Tekad']=wp(c);if(c.type==='Hero')z['Bekal']=c.r}
 z.Serangan=atk(c);z.Pertahanan=def(c);z.Nyawa=Math.max(0,life(c));
 if(c.type!=='Enemy'){z.Kondisi=c.t?'lelah':'siap';z.Misi=c.q?'ikut':'tidak ikut'}
 if(c.i===81)z.Token=c.r;
 }
 if(c.type==='Location')z.Kemajuan=c.p;
 if(c.type==='Enemy'||c.type==='Location')z['Ancaman area']=S.stage.includes(c)?contribution(c):0;
 if(c.type==='Enemy')z.Serang=attackBlock(c)?'dicegah':'normal';
 if(objective(c))z.Penjaga=c.guard?.name||'bebas';
 if(c.type==='Hero'){z.Bidang=match(c,'Spirit')&&c.sphere!=='Spirit'?c.sphere+' + Spirit':c.sphere;z.Gondor=trait(c,'Gondor')?'ya':'tidak';z.Tempur=has(c,115)?'dilarang':'boleh'}
 return z
}
function publicState(){
 let out=new Map();
 function record(uid,name,zone,values){out.set(uid,{name,zone,values})}
 record('player','Pemain','',{Ancaman:S.threat,'Kartu tangan':S.hand.length,'Poin kemenangan':victory(),'Ancaman tambahan':S.bonus});
 record('quest',C[S.q].name,'',{Tahap:S.q,Kemajuan:S.progress});
 for(const c of board()){
 record(c.u,c.name,S.team.includes(c)?'persekutuan':S.fight.includes(c)?'terlibat':S.loc===c?'lokasi aktif':'area ancaman',viewStats(c));
 for(let a of c.a)record(a.u,a.name,c.name,{Kondisi:a.t?'lelah':'siap'})
 }
 return out
}
function explain(title,kind,lines,why='',id=null){
 if(!S.tracing||!lines.length)return;
 S.traces.push({title,kind,lines,why,id,r:S.round,p:S.phase,batch:S.batch});
}
function traceChanges(){
 if(!S.tracing)return;
 let a=S.previous,b=publicState();S.previous=b;if(!a)return;
 let info=S.causes.at(-1)||['Alur permainan','Aturan'],lines=[];
 for(let [u,x] of b){
 let y=a.get(u);
 if(!y){let attached=!['persekutuan','terlibat','lokasi aktif','area ancaman'].includes(x.zone);lines.push(x.name+(attached?' dipasang pada ':' masuk · ')+x.zone+(x.zone==='area ancaman'&&x.values['Ancaman area']!=null?' · ancaman +'+x.values['Ancaman area']:''));continue}
 if(x.zone!==y.zone)lines.push(x.name+' · '+y.zone+' → '+x.zone);
 if(u==='quest'&&x.name!==y.name){lines.push(y.name+' → '+x.name);continue}
 let changes=[];
 for(let [k,v] of Object.entries(x.values)){
 let last=y.values[k];if(last===v||last==null)continue;
 changes.push(k+' '+last+' → '+v)
 }
 if(changes.length)lines.push(x.name+' · '+changes.join(' · '))
 }
 for(let [u,y] of a)if(!b.has(u)){
 let target=S.hand.some(c=>c.u===u)?'kembali ke tangan':S.victory.some(c=>c.u===u)?'masuk tumpukan kemenangan':S.prison?.u===u?'ditawan':S.dead.some(c=>c.u===u)?'gugur':'keluar dari meja';
 lines.push(y.name+' '+target)
 }
 if(lines.length)explain(info[0],info[1],lines,info[2],info[3])
}
function cause(title,kind,why){
 if(typeof title==='number')return [C[title].name,kind||triggerType(title),why||C[title].effect_summary,title];
 return [title,kind||'Aturan',why||'']
}
function pushCause(...args){if(S.tracing){traceChanges();S.causes.push(cause(...args))}}
function popCause(){if(S.tracing){traceChanges();S.causes.pop()}}
function* caused(source,operation,kind,why){
 pushCause(source,kind,why);
 try{return yield* operation}finally{popCause()}
}
function applyEffect(source,operation,kind,why){
 pushCause(source,kind,why);try{return operation()}finally{popCause()}
}
function* ordered(title,tasks){
 yield* engineCore.responses(tasks.filter(Boolean),{
  order:()=>[0],next:()=>0,
  choose:function*(_,valid){
   const equivalent=timing13()&&valid.every(t=>t.id===valid[0].id&&t.label===valid[0].label&&t.text===valid[0].text);
   if(valid.length>1&&!equivalent)return yield* ask(title,'Pilih respons yang diselesaikan lebih dulu. Kamu boleh melewati sisanya.',[...valid.map(t=>opt(t.label||C[t.id].name,t,null,t.text)),opt('Lewati semua',null)]);
   const task=valid[0];
   if(!task.confirm|| (yield* previewChoice(yes(C[task.id].name,task.text,task.button||'Gunakan'),task.id===0?{panel:'fixed',card:heroes().find(by(0)),host:heroes().find(by(0)),cost:1}:null)))return task
  },
  run:function*(task){yield* caused(task.id,task.run(),'Respons',task.text)}
 })
}
function optional(id,text,run,extra={}){return {id,text,confirm:true,run,...extra}}
function* chooseAmount(c,n){
 if(c.d>1&&n>1)n=yield* ask('Daughter of the Nimrodel','Berapa luka '+c.name+' yang ingin dipulihkan?',[opt('2 luka',2),opt('1 luka',1)]);
 heal(c,n)
}
function* supportShadow(e,s){
 if(!s)return;
 for(let a of gear().filter(x=>x.i===34&&!x.t)){
 if(yield* yes(a.name,'Intip bayangan baru milik '+e.name+' tanpa membukanya?','Intip')){
 applyEffect(34,()=>a.t=true);yield* ask(s.name,s.shadow_summary||'Tidak ada efek bayangan.',[opt('Lanjut',true)]);break
 }
 }
}


function rand(){return engineCore.random(S)}
function shuffle(a){return engineCore.shuffle(S,a)}
function card(i){return engineCore.makeCard(S,C,oathReprints,i)}
function pull(a,c){let i=a.indexOf(c);if(i>=0)return a.splice(i,1)[0]}
const sum=(a,f)=>a.reduce((n,c)=>n+f(c),0),by=i=>c=>c.i===i,
heroes=()=>S.team.filter(c=>c.type==='Hero'), allies=()=>S.team.filter(c=>c.type!=='Hero'),
ready=()=>S.team.filter(c=>!c.t), tired=()=>S.team.filter(c=>c.t),questers=()=>S.team.filter(c=>c.q),
field=()=>engineCore.field(S),
enemies=()=>field().filter(c=>c.type==='Enemy'),locations=()=>field().filter(c=>c.type==='Location'),
board=()=>S.team.concat(field()),gear=()=>board().flatMap(c=>c.a),has=(c,i)=>c.a.some(by(i)),
trait=engineCore.hasTrait,
match=(c,s)=>s==='Neutral'||c.sphere===s||c.a?.some(a=>a.icon===s&&M.adapt.includes(a.i))||(s==='Spirit'&&c.i===0&&has(c,20)),
sources=c=>heroes().filter(h=>match(h,c.sphere)),money=c=>sum(sources(c),h=>h.r),
count=(c,i)=>c.a.filter(by(i)).length,canEnter=c=>engineCore.canEnterUnique(c,[...board(),...gear()]),
restricted=c=>[20,53,54,55,56,115,116,117,B.torch].includes(c.i),
objective=c=>c.i>=115&&c.i<=117, permanent=c=>[133,137].includes(c.i),
hp=c=>statDetails(c,'hit_points').value,life=c=>hp(c)-c.d,
wp=c=>statDetails(c,'willpower').value,
atk=(c,e,defenders)=>statDetails(c,'attack',e,defenders).value,
def=c=>statDetails(c,'defense').value,
risk=c=>statDetails(c,'threat').value,
contribution=c=>c.b.zero?0:risk(c),
danger=()=>sum(S.stage,contribution)+S.bonus,will=()=>sum(questers(),wp),
victory=()=>sum(S.victory,c=>c.victory_points||0),
score=()=>S.threat+sum(S.dead,c=>c.threat_cost)+sum(heroes(),c=>c.d)+10*(S.round-1)-victory(),
goal=()=>S.q===B.surprise?4*enemies().length:S.q===B.chasm?0:C[S.q].quest_points,held=()=>gear().filter(objective).length;
function modify(c,key,n,i){engineCore.addPhaseModifier(c,key,n,C[i].name,effects15()?(i>=73?'encounter':'player'):undefined)}
function fogEffect(){
 const locations=S.stage.filter(x=>x.type==='Location');
 if(effects15())S.fog=(S.fog||0)+1;
 else for(const l of locations)modify(l,'r',1,107);
 return locations.length
}
function expireBonuses(duration){
 engineCore.expire(board().concat(gear()),duration);
 if(duration==='phase')delete S.fog
}
function note(msg){S.log.push({msg,r:S.round,p:S.phase})}
function fx(kind,c,n,target){
 if(kind==='draw')cue('draw');else if(['play','heal','shadow','progress','reveal'].includes(kind))cue(kind,c,n);
 else if(kind==='hurt')cue(n?'hurt':'engage',c,n);
 else if(kind==='quest')cue('quest',C[S.q]);
 S.fx.push({kind,u:c?.u,c,n,target:target?.u})}
function finish(win,msg){traceChanges();S.end={win,msg};note(msg);throw S.end}
function threat(n,why){const old=S.threat;S.threat=Math.max(0,S.threat+n);roundEvent12('threat',{},S.threat-old,why);if(n){note('Ancaman '+(n>0?'+':'')+n+' → '+S.threat);fx('threat',null,n)}if(S.threat>=50)finish(false,'Ancaman mencapai 50.')}
function change(c,n){c.r+=n;fx('gold',c,n)}
function untap(c){c.t=false;fx('ready',c)}
function heal(c,n){let k=Math.min(n,c.d);if(k){c.d-=k;roundEvent12('heal',c,k);traceChanges();if(c.i===3)explain('Gimli','Berkelanjutan',['Serangan '+(atk(c)+k)+' → '+atk(c)+' setelah '+k+' luka pulih.'],C[3].effect_summary,3);fx('heal',c,k);note(c.name+' pulih '+k+' nyawa.')}}
function draw(n){
 const result=engineCore.drawOutcome(n,S.loc?.i,S.iron.length);
 if(result==='none')return;
 if(result==='blocked'){explain(C[86].name,'Berkelanjutan',['Tarikan '+n+' kartu diblokir.'],C[86].effect_summary,86);note('Enchanted Stream menghalangi penarikan kartu.');return}
 if(result==='discard'){
  const a=S.iron.pop(),modern=effects15();
  if(modern)clean(a);
  S.ed.push(a);
  const text='Iron Shackles dibuang sebagai pengganti tarikan '+n+' kartu.';
  explain(C[112].name,modern?'Pengganti':'Wajib',[modern?text:'Tarikan '+n+' kartu dibatalkan. Belenggu dibuang.'],C[112].effect_summary,112);
  note(modern?text:'Iron Shackles membatalkan tarikan '+n+' kartu.');return
 }
 while(n--&&S.deck.length){
 let c=S.deck.shift();S.hand.push(c);fx('draw',c);note('Menarik '+c.name+'.')
 }}
const opt=engineCore.option;
function pickCards(list,sub){return list.map(c=>opt(c.name,c,c,sub?.(c)))}
// Preview metadata is local to a pending prompt. Never serialize it or
// advance a second copy of the encounter deck just to inspect a move.
const combatPrompts=new WeakMap(),planPrompts=new WeakMap();
// Printed metadata only. Creating an actual card would consume a game ID.
const printedGear=i=>({...C[i],i});
function* previewChoice(task,context){
 if(!context)return yield* task;
 let result=task.next();
 while(!result.done){
  (context.panel?planPrompts:combatPrompts).set(result.value,context);
  const index=yield result.value;
  result=task.next(index)
 }
 return result.value
}
const strikePower=(team,enemy)=>sum(team,h=>atk(h,enemy));
const netHits=engineCore.netHits;
function* decision(prompt){
 const k=yield prompt;
 return engineCore.answer(prompt,k)
}
function* ask(title,desc,opts,mode='list',extra={}){
 if(!opts.length)return null;
 traceChanges();
 const value=yield* decision({title,desc,opts,mode,...extra});
 if(S.tracing)S.batch++;
 return value
}
function* pick(title,desc,list,skip=false,sub){
 if(!list.length)return null;
 return yield* ask(title,desc,[...pickCards(list,sub),...(skip?[opt('Lewati',null)]:[])],'target')
}
function* yes(title,desc,btn='Gunakan'){return yield* ask(title,desc,[opt(btn,true),opt('Lewati',false)])}
function* pay(...v){let [c,k,j]=v;return yield* caused(c.i,do_pay(...v),'Biaya','Bayar '+(k??c.cost)+' bekal dari pahlawan yang memiliki ikon sesuai.')}
// Share payment order with the UI, including Aragorn's solo priority.
function paymentPool(c,p=null){
 const pool=heroes().filter(h=>(p==null||h.ctrl===p)&&match(h,c.sphere)&&h.r);
 return p==null?pool.sort((a,b)=>Number(b.i===0)-Number(a.i===0)):pool
}
function paymentPlan(pool,n,solo,first=null,split=false){
 const plan=pool.map(()=>0),order=pool.map((_,i)=>i);
 if(solo)order.reverse();
 if(first&&pool.includes(first))order.unshift(...order.splice(order.indexOf(pool.indexOf(first)),1));
 for(const i of order){
  plan[i]=Math.min(n,split?1:pool[i].r);
  n-=plan[i]
 }
 return plan
}
const questReveals=players=>S.q===124?0:players+Number(S.q===123||S.q===B.chasm);
const locationShare=(loc,n)=>loc&&!stageProtected(loc)?Math.min(Math.max(0,n),Math.max(0,loc.quest_points-loc.p)):0;
const takesProgress=()=>S.q!==120&&S.q!==124&&S.q!==B.chasm&&!S.cave?.lost;
function* do_pay(c,n=c.cost){
 if(n===0)return;
 const pool=paymentPool(c);
 const plan=paymentPlan(pool,n,true,null,c.i===50);
 if(c.i===50){pool.forEach((h,i)=>change(h,-plan[i]));return}
 if(pool.length>1&&money(c)>n){
 let o=yield* previewChoice(ask('Bayar '+n+' bekal',c.name+' · '+c.sphere+(pool.some(by(0))?'. Bekal Aragorn dipakai terakhir.':'. Pilih sumber pembayaran.'),[opt('Bayar otomatis',0),opt('Atur sendiri',1)],'pay',{pool,plan}),{panel:'pay',card:c,pool,cost:n,payer:null});
 if(o){plan.fill(0);for(let j=0;j<n;j++){
 let a=pool.filter((h,i)=>h.r>plan[i]);let h=a.length===1?a[0]:yield* previewChoice(pick('Pilih sumber bekal','Sisa biaya '+(n-j)+' untuk '+c.name+'.',a,false,h=>'Tersedia '+(h.r-plan[pool.indexOf(h)])),{panel:'manual',card:c,pool,remaining:n-j,reserved:[...plan]});plan[pool.indexOf(h)]++}}
 }
 pool.forEach((h,i)=>{if(plan[i])change(h,-plan[i])})
}
function* response(i,desc){
 let c=S.hand.find(by(i));if(!c||!sources(c).length||money(c)<c.cost)return false;
 if(!(yield* previewChoice(yes(c.name,desc,'Gunakan · '+c.cost),{panel:'response',card:c})))return false;
 yield* pay(c);applyEffect(i,()=>{pull(S.hand,c);S.bin.push(c);note('Respons '+c.name);fx('play',c)},'Respons',desc);return true
}
function attachmentForm(c){
 if(effects15()&&([79,112,B.eyes].includes(c.i)||objective(c)))engineCore.asAttachment(c);
 return c
}
function clean(c){
 if(c.i===M.guilt||effects15()&&c.type==='Attachment'&&C[c.i]?.type!=='Attachment')engineCore.restorePrinted(c,C[c.i]);
 Object.assign(c,{t:false,d:0,p:0,q:false,r:0,rush:0,b:{},temp:false,support:0,boost:false,sh:[],eng:false,done:false,hit:false,used:false,guard:null})}
function* detach(...v){let [c,k,j]=v;return yield* caused(c.i,do_detach(...v),'Dilepas','Bonus dan batasan perlengkapan ini berakhir.')}
function* do_detach(a){
 if(permanent(a))return;
 if(S.iron.includes(a)){if(effects15())clean(a);S.ed.push(pull(S.iron,a));note(a.name+' dilepas dari dek.');return}
 let parent=board().find(c=>c.a.includes(a));if(!parent)return;
 pull(parent.a,a);clean(a);note(a.name+' dilepas dari '+parent.name+'.');
 if(objective(a))S.stage.push(a);else if([79,B.torch,B.eyes,M.guilt].includes(a.i))S.ed.push(a);else if(!permanent(a))S.bin.push(a);
 if(life(parent)<=0&&S.team.includes(parent))yield* leave(parent)
}
function* attach(...v){let [c,k,j]=v;return yield* caused(k.i,do_attach(...v),'Terpasang',undefined)}
function* do_attach(c,a){
 c.a.push(attachmentForm(a));note(c.name+' mendapat '+a.name+'.');fx('ready',c);
 if(c.a.filter(restricted).length>2)yield* detach(yield* previewChoice(pick('Batas perlengkapan','Pilih satu kartu Restricted untuk dilepas. Maksimal dua per karakter.',c.a.filter(restricted)),{panel:'drop',host:c,card:a}))
}
function* leave(c,how='dead',batch=false){
 if(!S.team.includes(c))return;
 let hero=c.type==='Hero',dead=how==='dead',troll=dead&&S.trollHit===c;
 if(dead)roundEvent12('lost',c,1);
 note(c.name+(dead?' gugur.':' meninggalkan permainan.'));
 if(!batch&&c.i===131&&S.sc<2)finish(false,'Mendor meninggalkan permainan.');
 if(dead&&!batch)for(const a of gear().filter(by(137)))applyEffect(137,()=>threat(1,C[137].name));
 while(c.a.length){let a=c.a.pop();clean(a);if(objective(a))S.stage.push(a);else if([79,B.torch,B.eyes,M.guilt].includes(a.i))S.ed.push(a);else if(!permanent(a))S.bin.push(a)}
 pull(S.team,c);clean(c);
 if(hero){S.dead.push(c);if(!batch&&!heroes().length)finish(false,'Tidak ada pahlawan yang tersisa.')}
 else if(c.i!==131){
 if(how==='return')S.hand.push(c);else if(how==='shuffle'){S.deck.push(c);shuffle(S.deck)}else S.bin.push(c)}

 if(batch)return;
 if(troll&&S.sc===1&&S.campaign&&!S.scar){S.scar=true;yield* attach(yield* previewChoice(pick('Scarred','Hill Troll menghancurkan karakter. Pilih pahlawan penanggung beban.',heroes()),{panel:'equip',card:printedGear(137)}),card(137))}
 if(timing13()){
  const replies=[];
  if(dead)for(const h of heroes())for(const a of h.a.filter(by(56)))replies.push(optional(56,'Tambahkan 1 bekal untuk '+h.name+'?',function*(){change(h,1)},{label:a.name+' · '+h.name}));
  if(hero&&trait(c,'Dwarf')){
   const k=S.hand.find(by(18));
   if(k&&canEnter(k))replies.push(optional(18,'Turunkan Brok tanpa biaya.',function*(){yield* enter(k,S.hand)}))
  }
  if(!hero&&!replies.length){
   while(S.loc?.i!==86&&S.deck.length&&(yield* response(25,c.name+' pergi. Tarik dua kartu.')))applyEffect(25,()=>draw(2));
   return
  }
  if(!hero)for(const a of S.hand.filter(by(25)))replies.push(optional(25,'Bayar 1 bekal untuk menarik 2 kartu.',function*(){
   yield* pay(a);pull(S.hand,a);S.bin.push(a);fx('play',a);draw(2)
  },{when:()=>S.hand.includes(a)&&S.loc?.i!==86&&S.deck.length&&payable(a)}));
  return yield* ordered('Karakter meninggalkan permainan',replies)
 }
 if(dead)for(let h of heroes())if(has(h,56)&&(yield* yes('Horn of Gondor',c.name+' gugur. Tambahkan 1 bekal untuk '+h.name+'?')))applyEffect(56,()=>change(h,1));
 if(hero&&trait(c,'Dwarf')){
 let k=S.hand.find(by(18));if(k&&canEnter(k)&&(yield* yes(k.name,'Pahlawan Dwarf gugur. Turunkan Brok tanpa biaya.')))yield* enter(k,S.hand)
 }
 while(!hero&&S.loc?.i!==86&&S.deck.length&&(yield* response(25,c.name+' pergi. Tarik dua kartu.')))applyEffect(25,()=>draw(2))
}
function clearShadows(c){S.ed.push(...c.sh);c.sh=[]}
function valorAvailable(){return (priorRules()?gear().filter(by(133)).length:(S.valorGiven||0))<C[133].copies}
function takeValor(){if(priorRules())return card(133);S.valorGiven=(S.valorGiven||0)+1;return card(133)}
function fateHint(camp){
 if(priorRules())return '';
 const h=heroes().find(by(camp?.prison));
 return h?' '+h.name+' akan ditawan. Perlengkapan pada dirinya tidak aktif sampai ia bebas.':''
}
function discardEncounter(c){
 const destination=engineCore.outcome('discard',c.i===102?['top']:c.i===104?['shuffle']:[]);
 if(destination==='top')S.enc.unshift(c);
 else if(destination==='shuffle'){S.enc.push(c);shuffle(S.enc)}
 else S.ed.push(c)
}
function* removeField(c,batch=false){
 let active=S.loc===c;clearShadows(c);
 for(let a of [...c.a])yield* detach(a);
 if(active){cue('explore',c);S.loc=null}pull(S.stage,c);pull(S.fight,c);for(let o of S.stage)if(o.guard===c)o.guard=null;
 let backing=c.backing;clean(c);
 if(c.victory_points)S.victory.push(c);
 else if(c.i===138)(backing.i===112?S.ed:S.bin).push(backing);
 else discardEncounter(c);
 if(c.i===77&&S.deck.length&&(yield* yes(c.name,'Lihat lima kartu teratas, ambil satu, lalu kocok dek?'))){
 let a=yield* pick(c.name,'Ambil satu kartu dari lima teratas. Dek akan dikocok.',S.deck.slice(0,5),false,k=>types[k.type]+' · '+k.cost+' bekal');
 if(a)applyEffect(77,()=>{pull(S.deck,a);S.hand.push(a);fx('draw',a)});shuffle(S.deck)
 }
 if(!batch)yield* soloValor14(c)
}
function* soloValor14(c){
 if(c.i===93&&S.sc===1&&S.campaign&&valorAvailable()){let h=yield* previewChoice(pick('Valor','Hill Troll dikalahkan. Pilih pahlawan yang menerima Valor.',heroes().filter(x=>!has(x,133)),true),{panel:'equip',card:printedGear(133)});if(h)yield* attach(h,takeValor())}
}
function* damage(c,n,source=''){
 if(c&&caveChiefSafe(c)){note('Goblin Chieftain tidak bisa dilukai sampai tahap IV mencapai 8 kemajuan.');return false}
 if(!c||n<=0||!board().includes(c)&&!(c.i===92&&c===S.attacking))return false;
 markSoloWound(c,n,source);
 if(cavePillar(c))return false; // Valor can wound the pillar, but only exploration removes it.
 if(life(c)<=0){
 if(S.team.includes(c))yield* leave(c);
 else {note(c.name+' dikalahkan.');yield* removeField(c);if(c.i===75&&S.q===120)finish(true,'Ungoliant’s Spawn telah dikalahkan.');yield* check()}
 return true}
 if(c.i===2&&((yield* yes(c.name,'Glóin selamat dari '+n+' luka. Ambil '+n+' bekal dari responsnya?','Ambil bekal')))){applyEffect(2,()=>change(c,n));roundEvent12('response',c,n);note('Glóin mendapat '+n+' bekal dari luka.')}
 return false
}
// A pile is stored bottom first. Keep the old top-to-bottom order as the
// one-click default; choosing a card places it on top of the unchosen ones.
function* orderPile14(pile,from,p,decide,what){
 const left=pile.slice(from).reverse(),top=[];
 while(left.length>1&&left.some(c=>c.i!==left[0].i)){
  const opts=[opt('Pertahankan urutan',null,null,left.map(c=>c.name).join(' → ')),
   ...left.map((c,i)=>opt(c.name,i))];
  const k=yield* decide(p,'Urutan buangan',what+' · Pilih kartu '+(top.length?'berikutnya':'teratas')+'. Urutan ditampilkan dari atas ke bawah.',opts);
  if(k==null)break;
  top.push(left.splice(k,1)[0])
 }
 if(top.length)pile.splice(from,pile.length-from,...top.concat(left).reverse())
}
const soloDecide14=(_,title,desc,opts)=>ask(title,desc,opts);
function* discardShadows14(list,p,decide){
 const start=S.ed.length;
 for(const e of list)clearShadows(e);
 yield* orderPile14(S.ed,start,p,decide,'Bayangan pertemuan')
}
// Never put the identity or text of a facedown card in the decision or log.
function* shadowSeries14(e,valid,decide,resolve){
 const seen=new Set();
 while(valid()){
  const choices=e.sh.filter(c=>!seen.has(c));
  if(!choices.length)break;
  const k=choices.length===1?0:yield* decide('Urutan bayangan','Pemain pertama memilih satu kartu tertutup untuk dibuka. Setiap efek selesai sebelum kartu berikutnya.',choices.map((_,j)=>opt('Bayangan '+(j+1),j,null,j?'':'Dibagikan lebih dulu')));
  const s=choices[k];seen.add(s);yield* resolve(s)
 }
}
// Each call represents one effect. Freeze eligible targets, mark every wound,
// then remove the defeated cards before checking the quest or offering responses.
function* simultaneous14(list,n,source,ops){
 const targets=[...new Set(list)].filter(c=>board().includes(c));
 if(!n||!targets.length)return;
 const group=S.players||[S],dead=[],losses=[],scars=group.map(()=>0);
 const bins=group.map(s=>s.bin.length),enc=S.ed.length;
 for(const h of heroes())scars[h.ctrl??0]+=count(h,137);
 ops.log(source+' · '+n+' luka serentak pada '+targets.length+' sasaran.');
 for(const c of targets){
  if(caveChiefSafe(c)){ops.log(c.name+' tidak bisa dilukai.');continue}
  ops.wound(c,n,source);
  if(!cavePillar(c)&&life(c)<=0)dead.push(c)
 }
 const fallen=dead.filter(c=>S.team.includes(c)),defeated=dead.filter(c=>!S.team.includes(c));
 for(const c of fallen){
  const p=c.ctrl??0;
  losses.push({p,c,hero:c.type==='Hero'});
  yield* ops.leave(c)
 }
 for(const c of defeated)yield* ops.remove(c);
 if(fallen.some(by(131))&&S.sc<2)ops.end(false,'Mendor meninggalkan permainan.');
 ops.eliminate();
 for(const p of ops.order()){
  const total=scars[p]*losses.filter(x=>x.p===p).length;
  if(total)ops.raise(p,total,'Scarred')
 }
 for(const p of ops.order())yield* orderPile14(group[p].bin,bins[p],p,ops.decide,'Kartu pemain');
 yield* orderPile14(S.ed,enc,ops.order()[0],ops.decide,'Kartu pertemuan');
 if(defeated.length){
  if(S.q===120&&defeated.some(by(75)))ops.end(true,'Ungoliant’s Spawn dikalahkan.');
  yield* ops.advance();
  if(S.campaign&&S.sc===1)for(const c of defeated.filter(by(93)))yield* ops.valor(c)
 }
 const gloin=targets.find(c=>c.i===2&&S.team.includes(c));
 if(losses.length||gloin)yield* ops.responses(losses,gloin,n)
}
function markSoloWound(c,n,source){
 c.d+=n;noteRoundDamage12(c,n,source);traceChanges();
 if(c.i===3&&life(c)>0)explain('Gimli','Berkelanjutan',['Serangan '+(atk(c)-n)+' → '+atk(c)+' karena '+n+' luka baru.'],C[3].effect_summary,3);
 fx('hurt',c,n);note(c.name+' menerima '+n+' luka.')
}
function* responsesSolo14(losses,gloin,n){
 const replies=[];
 if(gloin)replies.push(optional(2,'Tambahkan '+n+' bekal setelah menerima luka.',function*(){change(gloin,n);roundEvent12('response',gloin,n)}));
 for(const {c} of losses)for(const h of heroes())if(has(h,56)){
  replies.push(optional(56,c.name+' gugur. Tambah 1 bekal pada '+h.name+'.',function*(){change(h,1)},{label:C[56].name+' · '+c.name}))
 }
 if(losses.some(x=>x.hero&&trait(x.c,'Dwarf'))){
  const k=S.hand.find(by(18));
  if(k&&canEnter(k))replies.push(optional(18,'Turunkan Brok tanpa biaya.',function*(){yield* enter(k,S.hand)}))
 }
 if(losses.some(x=>!x.hero))for(const a of S.hand.filter(by(25))){
  replies.push(optional(25,'Bayar 1 bekal untuk menarik 2 kartu.',function*(){
   yield* pay(a);pull(S.hand,a);S.bin.push(a);fx('play',a);draw(2)
  },{when:()=>S.hand.includes(a)&&S.loc?.i!==86&&S.deck.length&&payable(a)}))
 }
 yield* ordered('Respons setelah luka serentak',replies)
}
function* splash(list,n,source='Efek kartu'){
 if(!batchRules()||list.length<2){for(const c of list)yield* damage(c,n,batchRules()?source:'');return}
 yield* simultaneous14(list,n,source,{
  log:note,wound:markSoloWound,leave:c=>leave(c,'dead',true),remove:c=>removeField(c,true),end:finish,
  eliminate:()=>{if(!heroes().length)finish(false,'Tidak ada pahlawan yang tersisa.')},
  order:()=>[0],raise:(_,v,t)=>threat(v,t),decide:soloDecide14,advance:check,valor:soloValor14,responses:responsesSolo14
 })
}

function* progress(n,l=null){
 if(n<=0)return;
 let exploredTrail=false;
 if(l||S.loc){
 let c=l||S.loc,k=locationShare(c,n);c.p+=k;roundEvent12('loc',c,k);n-=k;fx('gold',c,k);note(c.name+' +'+k+' kemajuan.');
 if(c.p>=c.quest_points){note(c.name+' selesai dijelajahi.');yield* removeField(c);
  if(S.sc===4){yield* soloCave.explored(c);if(cavePillar(c))return}
  exploredTrail=c.i===O.trail}
 if(l&&!exploredTrail)return
 }
 if(!l&&n&&S.sc===4){
  const allowed=allowedProgress(n);
  if(n>allowed)note(S.cave.lost?'Lost in the Dark · kemajuan misi dicegah.':S.q===B.chasm?'The Chasm · selesaikan Cracked Pillar.':'Collapsed Mine · maksimal 4 kemajuan misi per ronde.');
  n=allowed;countCaveProgress(n)
 }
 if(!l&&n&&takesProgress()){
 S.progress+=n;roundEvent12('quest',{i:S.q},n);fx('progress',null,n);note(C[S.q].name+' +'+n+' kemajuan.');
 if(S.q===126&&S.prison&&(yield* yes('Bebaskan tawanan',S.prison.name+' akan menerima 1 luka. Nazgûl akan muncul.','Bebaskan'))){
 let h=S.prison;pushCause(126,'Penyelamatan');S.prison=null;S.team.push(h);yield* damage(h,1);popCause();applyEffect(109,()=>S.stage.push(card(109)));note('Nazgûl memasuki area ancaman.')}
 yield* check()
 }
 if(exploredTrail)yield* soloOath.trail()
}
function* check(...v){let [c,k,j]=v;return yield* caused('Tahap misi',do_check(...v),'Misi','Jika syarat tahap terpenuhi, lanjutkan ke tahap baru. Kelebihan kemajuan tidak ikut pindah.')}
function* do_check(){
 if(S.sc===4)return yield* soloCave.next();
 let q=S.q;if(S.setting||oathBlocked()||S.progress<goal()||q===120||q===124&&enemies().length||q===122&&enemies().some(by(93))||q===121&&enemies().some(by(75))||q===125&&!held()||q===126&&(held()<3||S.prison)||q===127&&enemies().some(by(109)))return;
 note(C[q].name+' selesai.');
 if([121,124,127,O.rear].includes(q))finish(true,'Semua tahap misi selesai.');
 function* mendorAfterStage(){
 let m=S.team.find(by(131));if(m?.t&&(yield* yes('Mendor','Tahap misi selesai. Siapkan Mendor dan tarik 1 kartu?')))applyEffect(131,()=>{untap(m);draw(1)})
 }
 const fork=timing13()&&q===119;
 if(!fork)yield* mendorAfterStage();
 S.q=q===119?(rand()<.5?120:121):q+1;S.progress=0;note('Tahap baru · '+C[S.q].name);fx('quest',null,0);
 if(S.sc===3)yield* soloOath.stage();
 if(S.q===120){
 let a=S.enc.concat(S.ed).filter(c=>trait(c,'Spider')).sort((a,b)=>Number(b.i===75)-Number(a.i===75)||b.i-a.i);
 let c=yield* pick('Pilih laba-laba','Cari di dek atau tumpukan buangan. Kalahkan Ungoliant’s Spawn untuk menang.',a.filter((c,i)=>a.findIndex(by(c.i))===i));
 if(c){pull(S.enc,c);pull(S.ed,c);S.stage.push(c);shuffle(S.enc);note(c.name+' masuk area ancaman.')}
 }
 if(fork)yield* mendorAfterStage();
 if(S.q===124){S.setting=true;yield* reveal();yield* reveal();S.setting=false;yield* check()}
}
function* exhaust(n,why){
 while(n--&&ready().length){let c=yield* pick(why,'Pilih karakter untuk dilelahkan'+(n?' (tersisa '+(n+1)+')':'')+'.',ready());c.t=true;note(c.name+' lelah.')}
}
function* engage(...v){let [c,k,j]=v;return yield* caused(c.i,do_engage(...v),'Pertemuan','Musuh keluar dari area ancaman dan menghadapi pemain. '+c.effect_summary)}
function* do_engage(e){
 pull(S.stage,e);S.fight.push(e);e.eng=true;note(e.name+' menghadapimu.');fx('hurt',e,0);
 if(e.i===87)applyEffect(87,()=>e.rush=(e.rush||0)+1,'Wajib','Mendekat membuat serangannya naik 1 hingga akhir ronde.');
 if(e.i===74)yield* damage(yield* pick(e.name,'Satu pahlawan harus menerima 5 luka.',heroes()),5);
 if(e.i===135)yield* exhaust(2,e.name);
 if(e.i===M.stalk)soloPaths.stalk();
 if(sharedGoblins())yield* soloOath.engaged(e,0)
}
function orc(){

 if(S.deck.length){let g=card(138);g.backing=S.deck.shift();S.fight.push(g);g.eng=true;note('Orc Guard menghadangmu.')}}
function recycle(){if(!S.enc.length&&S.phase===2&&S.ed.length){S.enc=shuffle(S.ed.splice(0));note('Dek pertemuan dikocok kembali.')}}
function* reveal(obj=null){
 recycle();let c=S.enc.shift();if(!c)return;
 return yield* caused(c.i,revealed(c,obj),'Saat dibuka')
}
function* revealed(c,obj){
 let i=c.i;note('Terungkap · '+c.name);fx('reveal',c);
 if(objective(c)){S.stage.push(c);if(obj)yield* reveal(obj);yield* reveal(c);return}
 let treach=c.type==='Treachery',surge=[92,104,113,136,O.runners,M.shiny,M.guilt].includes(i);
 if(S.sc===4)soloCave.tunnels(c);
 if(!treach){S.stage.push(c);if(obj)obj.guard=c;
 if(c.type==='Enemy'&&questers().some(by(5))&&(yield* caused(5,damage(c,1))))return}
 if(i===110||i===113||i===O.eyes||i===M.shiny)applyEffect(i,()=>threat(1,C[i].name+' · Doomed'),'Doomed','Kata kunci Doomed 1 menaikkan ancaman pemain sebanyak 1.');
 let cancel=false;
 if(!oathCannotCancel(i)&&(treach||[73,75,80,89,O.scavengers].includes(i))){
  const el=treach&&ready().find(by(7));
  const result=yield* engineCore.cancelWindow([0],
   ()=>response(64,'Batalkan efek '+c.name+'. '+c.effect_summary),
   function*(){return !!el&&(yield* yes('Eleanor',c.name+' · '+c.effect_summary+' Batalkan dan buka pengganti?','Batalkan efek'))});
  if(result==='replace'){
   applyEffect(7,()=>el.t=true);S.ed.push(c);
   explain('Eleanor','Respons',[c.name+' dibatalkan dan diganti.'],C[7].effect_summary,7);
   if(surge&&!priorRules()){explain(c.name,'Surge',['Buka satu kartu tambahan sebelum pengganti Eleanor.']);yield* reveal()}
   yield* reveal(obj);return
  }
  cancel=result==='cancel'
 }
 if(cancel)explain('A Test of Will','Respons',['Efek saat '+c.name+' dibuka dibatalkan. Kata kunci tetap berlaku.'],C[64].effect_summary,64);
 let keep=false;
 if(!cancel)switch(i){
 case M.shiny:case M.guilt:keep=yield* soloPaths.treachery(c);break;
 case B.ruin:case B.lost:case B.eyes:keep=yield* soloCave.treachery(c);break;
 case O.speed:case O.scavengers:case O.upon:case O.eyes:case O.arrows:surge=yield* soloOath.whenRevealed(c);break;
 case 73:yield* exhaust(1,c.name);break;
 case 75:questers().forEach(k=>modify(k,'w',-1,75));break;
 case 78:{let events=S.hand.filter(k=>k.type==='Event');for(let k of events)S.bin.push(pull(S.hand,k));if(events.length)note('Peristiwa dibuang · '+events.map(x=>x.name).join(', '));break}
 case 79:yield* attach(yield* previewChoice(pick(c.name,'Pilih pahlawan yang harus membayar 2 bekal untuk pulih saat pemulihan.',heroes()),{panel:'equip',card:printedGear(79)}),c);keep=true;break;
 case 80:yield* damage(yield* pick(c.name,'Pilih peserta misi yang menerima 2 luka.',questers()),2);break;
 case 83:{let a=S.stage.filter(x=>!objective(x));if(!S.stage.length)surge=true;else a.forEach(x=>modify(x,'r',1,83));break}
 case 84:yield* splash(tired(),1,c.name);break;
 case 89:{let k=yield* pick(c.name,'Keluarkan satu karakter dari misi. Ia tetap lelah.',questers());if(k)k.q=false;break}
 case 97:S.progress=Math.max(0,S.progress-4);break;
 case 101:yield* reveal();break;
 case 105:if(S.threat>=35)yield* splash([...S.team],1,c.name);break;
 case 106:threat(S.team.length-questers().length,C[106].name);break;
 case 107:{if(fogEffect()&&S.threat>=35&&S.hand.length)S.bin.push(pull(S.hand,yield* pick(c.name,'Buang satu kartu tangan.',S.hand)));break}
 case 111:S.bonus++;break;
 case 112:S.iron.push(attachmentForm(c));keep=true;explain(c.name,'Saat dibuka',[effects15()?'Buang Iron Shackles sebagai pengganti seluruh tarikan berikutnya.':'Seluruh tarikan berikutnya akan dibatalkan, walau mencakup beberapa kartu.'],c.effect_summary,i);break;
 case 136:{let a=heroes().filter(h=>h.d===Math.max(...heroes().map(k=>k.d)));let canExhaust=hurt().length>0&&hurt().every(k=>!k.t);let h=yield* ask(c.name,canExhaust?'Pilih dampak racun.':'Tidak bisa melelahkan seluruh karakter terluka. Pilih pahlawan dengan luka terbanyak.',[...(canExhaust?[opt('Lelahkan semua yang terluka',null)]:[]),...pickCards(a,()=>'+2 luka')]);if(h)yield* damage(h,2);else S.team.filter(k=>k.d).forEach(k=>k.t=true);break}
 }
 if(treach&&!keep)S.ed.push(c);
 if(surge){explain(c.name,'Surge',['Buka satu kartu pertemuan tambahan.'],'Surge tetap berlaku meski teks Saat dibuka dibatalkan.',i);yield* reveal()}
 recycle()
}


// Wolf Rider is an enemy in play only while making its shadow attack.
function gandalfTargets(){
 const rider=S.players?S.wolf:S.attacking,targets=enemies().filter(e=>!effects15()||allows(e,'damage','player'));
 return batchRules()&&rider?.i===92&&!targets.includes(rider)&&!S.ed.includes(rider)?[...targets,rider]:targets
}
function* enter(...v){let [c,k,j]=v;return yield* caused(c.i,do_enter(...v),'Masuk',undefined)}
function* do_enter(c,from,temp=false){
 pull(from,c);S.team.push(c);c.temp=temp;note(c.name+' bergabung'+(temp?' sampai akhir fase':'')+'.');fx('play',c);
 let k;
 switch(c.i){
 case 14:k=yield* pick(c.name,'Tarik satu musuh ke hadapanmu.',S.stage.filter(x=>x.type==='Enemy'),true);if(k)yield* engage(k);break;
 case 15:k=yield* pick(c.name,'Tambahkan 1 kemajuan pada lokasi pilihan.',locations().filter(l=>!stageProtected(l)),true);if(k)yield* caused(15,progress(1,k));break;
 case 17:{let orcs=enemies().filter(x=>trait(x,'Orc'));if(orcs.length&&(yield* yes(c.name,'Berikan 1 luka kepada tiap musuh Orc?')))yield* caused(17,splash(orcs,1,C[17].name));break}
 case 28:if(from===S.hand&&!temp){k=S.bin.findLast(x=>x.type==='Attachment');if(k&&(yield* yes(c.name,'Ambil kembali '+k.name+' dari tumpukan buangan.')))S.hand.push(pull(S.bin,k))}break;
 case 30:k=yield* pick(c.name,'Lepas satu Condition.',gear().filter(a=>!permanent(a)&&(a.i===79||a.i===B.eyes||trait(a,'Condition'))).concat(S.iron),true);if(k)yield* detach(k);break;
 case 72:k=yield* ask('Gandalf','Pilih satu efek saat Gandalf masuk permainan.',[opt('Tarik 3 kartu',1),opt('Turunkan ancaman 5',2),...pickCards(gandalfTargets(),e=>'4 luka · tersisa '+life(e)+' nyawa'),opt('Lewati',null)]);
 if(k===1)applyEffect(72,()=>draw(3),'Respons');else if(k===2)applyEffect(72,()=>threat(-5,C[72].name),'Respons');else if(k)yield* caused(72,damage(k,4),'Respons');break
 }}
const ranged=k=>[4,16,44,131].includes(k.i),able=c=>!c.t&&allows(c,'attack'),
canPlayAlly=()=>![125,126].includes(S.q)||!S.allyPlayed,
strikeTargets=()=>S.fight.filter(()=>S.team.some(able)).concat(S.stage.filter(c=>c.type==='Enemy'&&S.team.some(h=>h.i===8&&able(h)))),
blockable=()=>S.fight.filter(e=>!e.done&&!attackBlock(e)),
hurt=()=>S.team.filter(k=>k.d>0),handAllies=()=>S.hand.filter(k=>k.type==='Ally'&&canEnter(k)),
payable=c=>sources(c).length&&money(c)>=c.cost;
function targets(c){
 switch(c.i){
 case 32:return S.fight.filter(x=>allows(x,'attach','player'));
 case 35:case 46:return S.team;
 case 70:return locations();
 case 21:return allies().filter(k=>k.t);
 case 22:return heroes().filter(k=>!k.t&&heroes().some(h=>h.t));
 case 24:return handAllies();
 case 36:return hurt();
 case 38:return S.stage.filter(k=>k.type==='Enemy'&&!k.b.zero);
 case 39:return S.stage.filter(k=>k.type==='Location'&&!k.b.zero);
 case 47:return ready().filter(ranged);
 case 48:return blockable();
 case 49:return strikeTargets();
 case 65:return S.bin.filter(k=>k.type==='Ally'&&k.sphere!=='Neutral'&&canEnter(k)&&k.cost<=money(c));
 case 66:return S.fight;
 case 67:return S.bin.filter(k=>k.sphere==='Spirit');
 case 68:return S.dead;
 default:return c.type==='Attachment'?heroes():null
 }}
function needsDeck(i){return i===40||(i===37&&!priorRules())}
function phaseRestriction(i){
 if([38,39,M.waste].includes(i)&&S.phase!==2)return 'Tunggu fase '+phases[2]+'.';
 if((i===48||!priorRules()&&[50,52].includes(i))&&S.phase!==5)return 'Tunggu fase '+phases[5]+'.';
 return ''
}
function reason(c){
 let i=c.i;
 if([25,51,61,62,64].includes(i))return 'Kartu respons. Kamu akan ditawari saat pemicunya terjadi.';
 if(c.type!=='Event'&&S.phase!==1)return 'Turunkan saat fase Persiapan.';
 if(i===37&&S.loc?.i===86)return 'Enchanted Stream menutup tarikan kartu.';
 if(!canEnter(c))return 'Kartu unik ini sudah ada di meja.';
 if(c.type==='Ally'&&!canPlayAlly())return 'Batas satu sekutu per ronde.';
 const wait=phaseRestriction(i);if(wait)return wait;
 if(!sources(c).length)return 'Tidak ada pahlawan '+c.sphere+'.';
 if(money(c)<(c.cost==='X'?1:c.cost))return 'Bekal kurang. Tersedia '+money(c)+' dari '+c.cost+' yang dibutuhkan.';
 if(i===50&&sources(c).filter(k=>k.r).length!==3)return 'Butuh bekal dari tiga pahlawan.';
 if(i===132&&(S.support||!S.team.some(by(131)))||i===26&&!tired().length||[47,50].includes(i)&&!S.fight.length||i===41&&!heroes().some(k=>k.d)||needsDeck(i)&&!S.deck.length||i===63&&!S.bin.length||targets(c)?.length===0)return 'Belum ada sasaran yang sesuai.';
 return ''
}
function* use(...v){let [c,k,j]=v;return yield* caused(c.i,do_use(...v),'Mainkan',undefined)}
function* do_use(c){
 let i=c.i,options=targets(c),n=c.cost,k;
 if(options){
 k=yield* previewChoice(pick(c.name,i===24?'Pilih sekutu. Ia kembali ke tangan pada akhir fase.':i===22?'Lelahkan pahlawan ini untuk menyiapkan yang lain.':i===49?'Pilih musuh yang akan diserang.':'Pilih sasaran yang berpendar.',options,true,x=>i===65?x.cost+' bekal':i===20&&x.i===0?'Juga mendapat ikon Spirit':''),c.type==='Attachment'?{panel:'equip',card:c,paid:true}:i===65?{panel:'variable',card:c}:null);
 if(!k)return;
 if(i===65)n=k.cost
 }
 if(i===40)n=yield* previewChoice(ask(c.name,'Berapa kartu teratas yang ingin dilihat?',Array.from({length:Math.min(money(c),S.deck.length)},(_,i)=>opt((i+1)+' bekal',i+1))),{panel:'variable',card:c})
 yield* pay(c,n);note(c.name+' dimainkan · '+n+' bekal.');
 if(c.type==='Ally'){S.allyPlayed=true;yield* enter(c,S.hand);return}
 pull(S.hand,c);fx('play',c);
 if(c.type==='Attachment'){yield* attach(k,c);return}
 switch(i){
 case M.waste:case M.ranger:return yield* soloPaths.event(0,c);
 case 21:untap(k);break;
 case 22:k.t=true;untap(yield* pick(c.name,'Siapkan satu pahlawan lain.',heroes().filter(x=>x!==k&&x.t)));break;
 case 23:for(let h of S.team){modify(h,'x',1,23);if(trait(h,'Gondor'))modify(h,'f',1,23)}break;
 case 24:yield* enter(k,S.hand,true);break;
 case 26:tired().forEach(untap);break;
 case 36:heal(k,99);break;
 case 37:draw(3);break;
 case 38:case 39:k.b.zero=true;break;
 case 40:{let a=S.deck.splice(0,n);let z=yield* pick(c.name,'Pilih satu untuk tanganmu.',a);S.hand.push(pull(a,z));fx('draw',z);let order=[];
 while(a.length>1)order.push(pull(a,yield* pick(c.name,'Susun kembali dari atas ke bawah.',a)));S.deck.unshift(...order,...a);break}
 case 41:heroes().forEach(x=>heal(x,99));break;
 case 46:modify(k,'x',1,46);modify(k,'f',1,46);break;
 case 47:k.t=true;yield* splash([...S.fight],1,C[47].name);break;
 case 48:stopAttack(k,true,48);break;
 case 49:{let h=yield* previewChoice(pick(c.name,'Serang dengan satu karakter.',S.team.filter(x=>able(x)&&(S.fight.includes(k)||x.i===8))),{kind:'quick',enemy:k});yield* attack(k,[h]);break}
 case 50:if(priorRules())S.spears=true;else for(const x of S.fight)stopAttack(x,true,50);break;
 case 52:S.together=true;explain(c.name,'Aksi',['Beberapa karakter boleh membela bersama hingga akhir fase.'],c.effect_summary,i);break;
 case 60:threat(yield* ask(c.name,'Pilih satu efek. Dalam mode solo, keduanya hanya memengaruhimu.',[opt('Turun 6 · satu pemain',-6),opt('Turun 2 · semua pemain',-2)]),c.name);break;
 case 63:{let count=S.bin.length;S.deck.push(...S.bin.splice(0));shuffle(S.deck);explain(c.name,'Aksi',[count+' kartu dikocok ke dek. Will of the West keluar dari permainan.'],c.effect_summary,i);return}
 case 65:yield* enter(k,S.bin);break;
 case 66:if(priorRules()&&k.i===138){yield* removeField(k);yield* check()}else{pull(S.fight,k);k.eng=false;S.stage.push(k);explain(c.name,'Aksi',[k.name+' kembali ke area ancaman.'+(S.attacking===k?' Serangan yang sudah dimulai tetap berlangsung.':'')],c.effect_summary,i)}break;
 case 67:S.hand.push(pull(S.bin,k));break;
 case 68:S.team.push(pull(S.dead,k));break;
 case 132:S.support=true;S.team.find(by(131)).support=2;break
 }
 S.bin.push(c)
}
function abilities(){
 let list=[];
 for(let h of S.team){
 let ok=false;
 switch(h.i){
 case 6:ok=!h.used&&S.hand.length;break;
 case 9:case 29:ok=!h.t&&S.enc.length;break;
 case 10:ok=!h.used&&h.r&&hurt().length;break;
 case 11:ok=!h.t&&!h.used&&S.deck.length&&S.loc?.i!==86;break;
 case 13:ok=!h.t;break;
 case 27:ok=!h.t&&heroes().some(c=>c.d);break;
 case 31:ok=!h.t&&S.deck.length&&S.loc?.i!==86;break;
 case 45:ok=!h.used;break
 }
 if(ok)list.push(h);
 for(let c of h.a)if(!c.t&&(c.i===19||c.i===35&&h.d||c.i===71&&h.t||c.i===33&&S.hand.length&&(c.b.times||0)<3))list.push(c)
 }
 return list.concat(S.paths?soloPaths.actions(0):[],caveTorchActions(0),oathDens(),S.stage.filter(c=>objective(c)&&!c.guard))
}
function* ability(...v){let [c,k,j]=v;return yield* caused(c.i,do_ability(...v),'Aksi',undefined)}
function* do_ability(c){
 if(c.i>=M.guilt&&c.i<=M.lead)return yield* soloPaths.use(0,c);
 if(c.i===B.torch)return yield* soloCave.useTorch(0,c);
 if(c.i===O.den)return yield* soloOath.den(c,0);
 let h=S.team.find(k=>k.a.includes(c))||c,k;
 if(![6,33,115,116,117].includes(c.i)){note('Kemampuan · '+c.name);fx('ready',h)}
 switch(c.i){
 case 6:case 33:{
 let stat=c.i===6?'w':yield* ask(c.name,'Bonus hingga akhir fase.',[opt('+1 tekad','w'),opt('+1 pertahanan','f')]);
 let a=yield* pick(c.name,'Pilih kartu yang akan dibuang.',S.hand,true);if(!a)return;note('Kemampuan · '+c.name+' · Buang '+a.name);fx('ready',h);S.bin.push(pull(S.hand,a));c.used=true;c.b.times=(c.b.times||0)+1;modify(h,stat,1,c.i);break}
 case 9:case 29:c.t=true;k=S.enc[0];if(yield* ask(c.name,'Kartu teratas · '+k.name+'. '+k.effect_summary,[opt('Biarkan di atas',false,k),...(c.i===9?[opt('Pindahkan ke bawah',true)]:[])]))S.enc.push(S.enc.shift());break;
 case 10:k=yield* previewChoice(pick(c.name,'Sembuhkan 1 luka dengan 1 bekal.',hurt()),{panel:'fixed',card:c,host:c,cost:1});change(c,-1);c.used=true;heal(k,1);break;
 case 11:case 31:c.t=true;c.used=true;draw(c.i===11?2:1);break;
 case 13:c.t=true;S.team.forEach(x=>modify(x,'w',1,13));break;
 case 19:c.t=true;change(h,2);break;
 case 27:k=yield* pick(c.name,'Sembuhkan hingga 2 luka pahlawan.',heroes().filter(x=>x.d));c.t=true;yield* chooseAmount(k,2);break;
 case 35:c.t=true;heal(h,2);break;
 case 45:c.used=true;c.boost=true;modify(c,'x',5,45);break;
 case 71:c.t=true;untap(h);break;
 default:
 k=yield* previewChoice(pick(c.name,'Klaim dengan menaikkan ancaman 2. Pilih pembawa.',heroes(),true),{panel:'equip',card:c,claim:true});if(!k)return;
 note('Klaim · '+c.name);threat(2,c.name);pull(S.stage,c);yield* attach(k,c);
 if(S.mendor&&!S.mendorOffered){S.mendorOffered=true;if(yield* yes('Bebaskan Mendor','Objektif pertama diambil. Kembalikan Mendor dengan 1 luka? Kesempatan ini hanya muncul sekali.','Bebaskan')){pushCause(130,'Respons');S.team.push(S.mendor);yield* damage(S.mendor,1);S.mendor=null;popCause()}}
 yield* check()
 }}
function* windowActions(title,desc,next,force=false,valid=()=>true,forecast=null){
 while(valid()){
 let cards=S.hand.filter(c=>!reason(c)),ab=abilities();
 if(!force&&!cards.length&&!ab.length)return;
 let c=yield* previewChoice(ask(title,typeof desc==='function'?desc():desc,[opt(next,null),...pickCards(cards),...pickCards(ab)],'window',{cards,ab}),forecast?.());
 if(!c)return;
 if(cards.includes(c))yield* use(c);else yield* ability(c)
 }}
function* phase(p){
 if(effects15())expireBonuses('phase');
 for(let c of [...S.team])if(c.temp||c.boost){
 let shuffleBack=c.boost;
 if(c.temp&&c.boost)shuffleBack=yield* ask('Beorn dan Sneak Attack','Kedua efek jatuh pada akhir fase. Pilih mana yang berlaku lebih dulu.',[opt('Kembali ke tangan',false),opt('Kocok ke dek',true)]);
 yield* caused(shuffleBack?45:24,leave(c,shuffleBack?'shuffle':'return'),'Akhir fase')
 }
 pushCause('Akhir fase '+phases[S.phase],'Durasi','Bonus dan pengurangan yang hanya berlaku selama fase ini berakhir.');
 if(!effects15())expireBonuses('phase');
 if(S.cave)S.cave.lost=false;
 S.bonus=0;S.together=false;S.spears=false;popCause();checkpoint12(p);engineCore.setPhase(S,p);note('Fase '+phases[p]);
}
function* quest(...v){let [c,k,j]=v;return yield* caused('Peserta misi',do_quest(...v),'Misi','Peserta lelah saat berangkat dan tetap menyumbang tekad kecuali dikeluarkan dari misi.')}
function* do_quest(){
 if(S.q===127)applyEffect(127,orc,"Wajib","Awal fase misi memunculkan Orc Guard dari atas dek pemain.");recycle();
 if(S.cfg.detail||S.sc===4||oathDens().length||S.team.some(by(13))||S.hand.some(c=>[24,65,68,26,21,22,49].includes(c.i)&&!reason(c)))yield* windowActions('Awal misi','Kamu dapat memakai aksi sebelum memilih peserta.','Pilih peserta');
 let sel=[];
 while(true){
 let k=yield* previewChoice(ask('Pilih peserta misi','Klik karakter siap. Sisakan pembela untuk menghadapi musuh.',[opt('Kirim ke misi',null),...pickCards(ready())],'select',{sel,job:'quest'}),{panel:'quest'});
 if(!k)break;
 if(!pull(sel,k))sel.push(k)
 }
 for(let h of sel){h.t=true;h.q=true}
 note('Peserta misi · '+(sel.map(c=>c.name).join(', ')||'tidak ada'));

 let replies=[];
 for(let h of sel){
 if(h.i===1)replies.push({id:1,text:'Beri 1 bekal kepada pahlawan peserta misi.',run:function*(){
 let target=yield* previewChoice(pick('Théodred','Beri 1 bekal kepada pahlawan peserta misi. Aragorn bisa memakainya untuk siap lagi.',sel.filter(x=>x.type==='Hero'&&S.team.includes(x)),true),{panel:'gift',card:h});
 if(target)change(target,1)
 }});
 if(h.i===0)replies.push(optional(0,'Bayar 1 bekal Aragorn agar siap lagi tanpa meninggalkan misi.',function*(){change(h,-1);untap(h)},{when:()=>h.t&&h.r>0,button:'Siapkan Aragorn'}));
 if(h.i===58)replies.push(optional(58,'Tambahkan 1 kemajuan di lokasi aktif.',function*(){yield* progress(1,S.loc)},{when:()=>!!S.loc}));
 if(h.i===59)replies.push(optional(59,'Tambahkan 1 kemajuan di setiap lokasi di area ancaman.',function*(){for(let l of S.stage.filter(k=>k.type==='Location'))yield* progress(1,l)},{when:()=>S.stage.some(k=>k.type==='Location')}));
 }
 yield* ordered('Respons peserta misi',replies);
 if(S.cfg.detail||abilities().some(c=>[9,29].includes(c.i)))yield* windowActions('Sebelum membuka kartu','Gunakan aksi yang tersedia sebelum kartu pertemuan dibuka.','Buka pertemuan');
 let n=questReveals(1);
 for(let i=0;i<n;i++)yield* reveal();
 yield* windowActions('Hasil misi',()=>will()+' tekad melawan '+danger()+' ancaman. '+(will()>danger()?'Maju '+(will()-danger())+' langkah.':will()===danger()?'Seimbang.':'Ancaman naik '+(danger()-will())+'.'),'Selesaikan misi',true,undefined,()=>({panel:'result'}));
 let diff=will()-danger();roundEvent12('resolve',{i:will()},danger());note('Misi · '+will()+' tekad − '+danger()+' ancaman = '+diff);
 if(diff>0)yield* caused('Hasil misi',progress(diff),'Misi',will()+' tekad − '+danger()+' ancaman. Kemajuan mengisi lokasi aktif lebih dulu.');
 if(diff<0){applyEffect('Misi gagal',()=>threat(-diff,'Misi gagal'),'Misi',danger()+' ancaman − '+will()+' tekad. Selisih menaikkan ancaman pemain.');for(let j of S.stage.filter(by(108))){let o=yield* pick(j.name,'Kocok kembali satu objektif ke dek pertemuan.',S.stage.filter(objective));if(o)applyEffect(108,()=>{o.guard=null;S.enc.push(pull(S.stage,o));shuffle(S.enc)})}}
 S.team.forEach(h=>h.q=false)
}
function* travel(...v){let [c,k,j]=v;return yield* caused('Perjalanan',do_travel(...v),'Fase','Lokasi aktif berhenti menyumbang ancaman di area. Kemajuan misi akan mengisinya lebih dulu.')}
function* do_travel(){
 if(S.loc)return;
 let a=locations().filter(l=>(S.sc!==4||soloCave.canTravel(l))&&(S.sc!==3||soloOath.canTravel(l))&&(l.i!==76||heroes().some(k=>!k.t))&&(l.i!==85||S.hand.length>=2)&&(l.i!==77||S.enc.length||priorRules()));
 let required=a.filter(by(99));let l=(required.length>1?yield* pick('The East Bight','Perjalanan wajib. Pilih salah satu lokasi ini.',required):required[0])|| (yield* pick('Pilih lokasi','Lokasi aktif berhenti menyumbang ancaman. Selesaikan lokasinya sebelum maju di misi.',a,true,c=>c.quest_points-c.p+' langkah'));
 if(!l)return;
 if(S.sc===4)yield* soloCave.travelCost(l);
 if(S.sc===3)yield* soloOath.travelCost(l);
 if(l.i===76){let h=yield* pick(l.name,'Lelahkan satu pahlawan.',heroes().filter(c=>!c.t));applyEffect(76,()=>h.t=true,'Biaya perjalanan')}
 if(l.i===85)applyEffect(85,()=>{for(let i=0;i<2;i++)S.bin.push(S.hand.splice(Math.floor(rand()*S.hand.length),1)[0]);note(l.name+' · Buang '+S.bin.slice(-2).map(x=>x.name).join(' dan '))},'Biaya perjalanan');
 if(l.i===77){explain(l.name,'Biaya perjalanan',['Buka kartu pertemuan sebelum menjadikan lokasi ini aktif.'],l.effect_summary,l.i);yield* reveal()}
 S.loc=pull(S.stage,l);cue('travel',l);note('Berjalan ke '+l.name+'.');fx('ready',l);
 if(S.sc===3)yield* soloOath.traveled(l);
 if(l.i===114)applyEffect(114,orc,'Wajib','Perjalanan ke Tower Gate mengubah kartu teratas dek pemain menjadi Orc Guard 1/1/1.');
 if(l.i===90){let c=yield* pick(l.name,'Siapkan satu karakter yang lelah.',tired(),true);if(c)applyEffect(l.i,()=>untap(c))}
 if(l.i===91&&(yield* yes(l.name,'Tarik dua kartu.','Tarik kartu')))applyEffect(91,()=>draw(2));
 if(l.i===98)yield* caused(98,progress(1,l));
 while(S.loc&&ready().some(h=>match(h,'Spirit'))&&(yield* response(61,'Lelahkan karakter Spirit untuk 2 kemajuan.'))){(yield* pick('Strength of Will','Pilih karakter.',ready().filter(h=>match(h,'Spirit')))).t=true;yield* caused(61,progress(2,l))}
}
const orderEnemy=(a,b)=>effectiveCost(b)-effectiveCost(a);
function* encounter(){
 let a=S.stage.filter(c=>c.type==='Enemy').sort(orderEnemy);
 let k=yield* pick('Hadapi musuh',S.q===123?'Hanya pertemuan sukarela pada tahap ini.':'Pilih satu musuh secara sukarela. Musuh dengan ambang ≤ '+S.threat+' tetap mendekat otomatis.',a.filter(e=>e.i!==94||a.length===1),true,e=>effectiveCost(e)<=S.threat&&S.q!==123?'Otomatis':'Sukarela');
 if(k)yield* engage(k);
 if(S.cfg.detail)yield* windowActions('Periksa ambang','Kamu masih bisa mengubah ancaman sebelum musuh mendekat.','Periksa musuh');
 if(S.q!==123)while(true){
 let legal=S.stage.filter(c=>c.type==='Enemy'&&effectiveCost(c)<=S.threat).sort(orderEnemy);
 if(!legal.length)break;
 let tied=legal.filter(e=>effectiveCost(e)===effectiveCost(legal[0]));
 let e=tied.length===1?tied[0]:yield* pick('Ambang sama','Tentukan musuh yang mendekat dahulu.',tied);
 yield* engage(e)
 }
}


function deal(e){if(S.enc.length){let s=S.enc.shift();e.sh.push(s);return s}}
function* attack(...v){let [c,k,j]=v;return yield* caused('Serangan ke '+c.name,do_attack(...v),'Serangan','Penyerang dilelahkan. Pertahanan dikurangi satu kali dari total serangan.')}
function* do_attack(e,list){
 let names=list.map(h=>h.name).join(' + ');
 for(let h of list){h.t=true;fx('strike',h,0,e)}
 traceChanges();
 if(timing13()){
  let killed=false;
  const replies=list.flatMap(h=>h.a.filter(a=>a.i===133&&!a.t).map(a=>optional(133,'Sembuhkan 1 luka '+h.name+' dan beri 1 luka pada '+e.name+'.',function*(){
   a.t=true;heal(h,1);killed=yield* damage(e,1)
  },{label:'Valor · '+h.name,when:()=>!killed&&S.team.includes(h)})));
  yield* ordered('Penyerang dipilih',replies);
  if(killed)return
 }else for(let h of list)for(let a of h.a.filter(c=>c.i===133&&!c.t)){
 if(yield* yes('Valor','Sembuhkan 1 luka '+h.name+' dan beri 1 luka pada '+e.name+'.')){
 pushCause(133);a.t=true;heal(h,1);let killed=yield* damage(e,1);popCause();if(killed)return
 }}
 let valid=()=>board().includes(e)&&list.some(h=>S.team.includes(h));
 if(S.cfg.detail)yield* windowActions('Sesudah deklarasi',names+' menyerang '+e.name+'. Aksi sekarang bisa menambah kekuatan.','Hitung serangan',false,valid);
 if(!valid())return;
 let attackers=list.filter(h=>S.team.includes(h)),power=strikePower(attackers,e);
 for(let h of attackers)if(atk(h,e)!==atk(h)){
 let id=h.i===8&&S.stage.includes(e)?8:53;
 explain(C[id].name,'Berkelanjutan',[h.name+' · Serangan '+atk(h)+' → '+atk(h,e)+' melawan '+e.name],(h.i===8&&S.stage.includes(e)?'Dúnhere menyerang sendiri ke area ancaman. ':'')+(has(h,53)&&trait(e,'Orc')?'Blade of Gondolin memberi +1 per pedang melawan Orc.':''),id);
 }
 if(S.cfg.detail)yield* windowActions('Kekuatan ditetapkan',power+' serangan sudah dihitung. Bonus berikutnya tidak mengubah total ini.','Terapkan serangan',false,valid);
 if(!valid())return;
 let n=attackHits(e,power),line=names+' · '+power+' serang − '+def(e)+' bertahan = '+n+' luka.';
 note(line);explain('Serangan ke '+e.name,'Serangan',[line],'Jumlahkan kekuatan semua penyerang. Kurangi pertahanan musuh sekali.');
 clash(attackers,e,power,def(e));
 if(cavePillar(e)){e.d+=n;note('Cracked Pillar · '+e.d+' / 4 luka.');return}
 if(yield* damage(e,n,attackers.map(h=>h.name).join(' + '))){
 let replies=[];
 for(let h of attackers){
 if(h.i===4)replies.push(optional(4,'Legolas ikut mengalahkan '+e.name+'. Tambah 2 kemajuan.',function*(){yield* progress(2)}));
 for(let a of h.a.filter(by(53)))replies.push(optional(53,h.name+' menumpas '+e.name+'. Tambah 1 kemajuan.',function*(){yield* progress(1)},{label:a.name+' · '+h.name}))
 }
 yield* ordered('Kemajuan setelah serangan',replies)
 }
 if(S.cfg.detail)yield* windowActions('Sesudah menyerang','Gunakan aksi sebelum serangan berakhir.','Akhiri serangan')
}

// Pursued by Shadow tests exhaustion separately from the ability to return
// a card to a player's hand. Mendor belongs to the scenario.
function pursuedTargets(allies){
 const exhausted=allies.filter(h=>h.t);
 return {choices:priorRules()?exhausted:exhausted.filter(h=>h.type==='Ally'),raise:!exhausted.length}
}
function* shadow(...v){let [c,k,j]=v;return yield* caused(j.i,do_shadow(...v),'Bayangan',j.shadow_summary)}
function* do_shadow(e,defs,s){
 let un=!defs.some(h=>S.team.includes(h)),a,k;
 note('Bayangan · '+s.name+' · '+(s.shadow_summary||'tanpa efek'));fx('shadow',s);
 if(!s.shadow_summary){explain(s.name,'Bayangan',['Tidak ada efek bayangan untuk '+e.name+'.']);return}
 if(!oathCannotCancel(s.i,true)&&(yield* response(62,'Batalkan bayangan '+s.name+' · '+s.shadow_summary))){explain('Hasty Stroke','Respons',['Bayangan '+s.name+' dibatalkan.'],C[62].effect_summary,62);return}
 let oldExtra=S.extra;
 explain(s.name,'Bayangan',[e.name+' · '+s.shadow_summary],un?'Tanpa pembela.':'Serangan dihadapi pembela.',s.i);
 switch(s.i){
 case M.stalk:soloPaths.shadow(e,s);break;
 case O.spiders:case O.great:case O.speed:case O.troop:case O.runners:case O.upon:case O.eyes:case O.arrows:
  yield* soloOath.shadow(s,0,un,S);break;
 case B.warg:case B.tunnels:case B.passage:case B.mine:case B.lost:yield* soloCave.shadow(0,s,e,defs,S);break;
 case 73:yield* exhaust(un?2:1,s.name);break;
 case 74:yield* splash([...S.team],un?2:1,s.name);break;
 case 75:threat(un?8:4,'Bayangan '+s.name);break;
 case 80:S.extra+=un?3:1;break;
 case 83:case 87:case 110:{
 a=(s.i===83&&!un?defs.flatMap(h=>h.a):gear().filter(x=>x.i!==79)).filter(x=>!permanent(x));
 if(un&&s.i!==87){for(let x of a)yield* detach(x)}
 else if(a.length)yield* detach(yield* pick(s.name,'Pilih satu perlengkapan yang dilepas.',a,false,x=>board().find(h=>h.a.includes(x))?.name));break}
 case 88:S.extra++;if(un)threat(3,'Bayangan '+s.name);break;
 case 92:{
  pull(e.sh,s);
  if(!batchRules()){S.wolves.push(s);break}
  // The Rider interrupts combat. Keep all modifiers on the suspended attack.
  const keys=['attacking','extra','ignore','oathRepeat','oathReturn','returnOnKill','threatOnHit'];
  const parent=keys.map(k=>[k,S[k],Object.hasOwn(S,k)]);
  note('Wolf Rider menyela serangan '+e.name+'.');
  try{
   yield* enemyAttack(s,true);
   if(!S.ed.includes(s))S.wolves.push(s)
  }finally{for(const [key,value,exists] of parent)if(exists)S[key]=value;else delete S[key]}
  note('Lanjutkan serangan '+e.name+'.');break
 }
 case 96:S.extra+=un?2:1;break;
 case 97:S.ignore=true;break;
 case 100:S.progress=Math.max(0,S.progress-(un?3:1));break;
 case 101:yield* supportShadow(e,deal(e));break;
 case 104:S.extra+=S.threat>=35?2:1;break;
 case 106:{
 const {choices,raise}=pursuedTargets(allies());
 k=yield* pick(s.name,'Kembalikan sekutu lelah ke tangan.',choices);
 if(k)yield* leave(k,'return');else if(raise)threat(3,'Bayangan '+s.name);else explain(s.name,'Bayangan',['Mendor lelah, tetapi tidak bisa kembali ke tangan pemain.'],s.shadow_summary,106);
 break}
 case 111:threat(S.fight.length,'Bayangan '+s.name);break;
 case 112:pull(e.sh,s);S.iron.push(attachmentForm(s));explain(s.name,'Bayangan',[effects15()?'Buang Iron Shackles sebagai pengganti seluruh tarikan berikutnya.':'Tarikan berikutnya dibatalkan seluruhnya.'],s.effect_summary,112);break;
 case 135:pull(e.sh,s);yield* engage(s);break;
 case 136:hurt().forEach(h=>h.t=true);break
 }
 if(oldExtra!==S.extra)explain(s.name,'Bayangan',[e.name+' · Serangan '+(atk(e)+oldExtra)+' → '+(atk(e)+S.extra)],s.shadow_summary,s.i);
 if(e.i===109&&(!batchRules()||S.fight.includes(e)))yield* caused(109,leave(yield* pick(e.name,'Buang satu karakter sesudah efek bayangan.',S.team),'discard'))
}
function* enemyAttack(...v){let [c,k,j]=v;return yield* caused(c.i,do_enemyAttack(...v),'Serangan','Luka sama dengan serangan setelah efek bayangan dikurangi pertahanan pembela.')}
function* do_enemyAttack(e,wolf=false){
 S.attacking=e;S.extra=0;S.ignore=false;e.done=true;
 if(S.sc===4){delete S.returnOnKill;delete S.threatOnHit;if(yield* soloCave.cancelWarg(e,0))return}
 if(e.i===82||wolf){let extraCard=deal(e);if(extraCard){
 explain(e.name,'Wajib',[wolf?'Wolf Rider mendapat bayangannya sendiri.':'Musuh mendapat satu kartu bayangan tambahan.'],wolf?C[92].shadow_summary:e.effect_summary,e.i);
 yield* supportShadow(e,extraCard)}}if(e.i===95)applyEffect(95,()=>threat(1,e.name));
 let valid=()=>wolf?!S.ed.includes(e):board().includes(e);
 if(S.cfg.detail)yield* windowActions('Sebelum membela',e.name+' sudah menyerang. Kamu masih bisa menyiapkan pembela.','Pilih pembela',false,valid);
 if(!valid())return;
 let defs=[];
 while(S.team.some(h=>able(h)&&!defs.includes(h))){
 let h=yield* previewChoice(ask('Bertahan',e.name+' menyerang dengan kekuatan '+atk(e)+'. Bayangan bisa mengubah hasil.',[...pickCards(S.team.filter(able).filter(h=>!defs.includes(h)),h=>def(h)+' pertahanan'),opt(defs.length?'Cukup':'Tanpa pembela',null)],'target',{enemy:e,sel:defs}),{kind:'defend',enemy:e});
 if(!h)break;defs.push(h);h.t=true;if(!S.together||wolf&&!priorRules())break
 }
 if(defs.length)cue("guard",defs[0]);
 const canRetaliate=!effects15()||allows(e,'damage','player');
 let defenders=(canRetaliate?defs:[]).filter(by(43)).map(h=>optional(43,'Beri 1 luka pada '+e.name+' sebelum bayangan.',function*(){yield* damage(e,1)},{when:valid}));
 if(defs.length&&canRetaliate)for(const c of S.hand.filter(by(51)))defenders.push(optional(51,'Bayar 2 bekal Tactics untuk memberi 2 luka pada '+e.name+'.',function*(){
 yield* pay(c);pull(S.hand,c);S.bin.push(c);fx('play',c);note('Respons · '+c.name);yield* damage(e,2)
 },{when:()=>valid()&&S.hand.includes(c)&&payable(c)}));
 yield* ordered('Respons pembela',defenders);
 if(!valid())return;
 if(S.cfg.detail){yield* windowActions('Sebelum bayangan','Pakai aksi sebelum membuka kartu bayangan.','Buka bayangan',false,valid);if(!valid())return}
 const seen=new Set(),wasBlank=priorRules()&&e.sh.length>0&&e.sh.every(s=>!s.shadow_summary);
 if(batchRules())yield* shadowSeries14(e,valid,ask,s=>shadow(e,defs,s));
 else while(e.sh.some(s=>!seen.has(s))){
 let s=e.sh.find(k=>!seen.has(k));seen.add(s);yield* shadow(e,defs,s)
 }
 let live=()=>defs.filter(h=>S.team.includes(h)),amount=()=>netHits(atk(e)+S.extra,S.ignore?0:sum(live(),def));

 let desc=()=>e.name+' · '+(atk(e)+S.extra)+' serang − '+(S.ignore?0:sum(live(),def))+' bertahan = '+amount()+' luka. '+(!live().length?'Satu pahlawan menanggung semuanya.':'');
 yield* windowActions('Serangan musuh',desc,'Terapkan luka',true,valid,()=>({kind:'revealed',enemy:e,power:atk(e)+S.extra,armor:S.ignore?0:sum(live(),def),members:live()}));
 if(!valid())return;
 let n=amount(),d=live().length===1?live()[0]:n?yield* previewChoice(pick('Penerima luka',n+' luka dari '+e.name+'.',live().length?live():heroes(),false,h=>life(h)+' nyawa'),{kind:'damage',enemy:e,power:atk(e)+S.extra,armor:S.ignore?0:sum(live(),def),members:live()}):null;
 explain(e.name,'Serangan',[desc()],S.ignore?'Efek Despair mengabaikan pertahanan.':live().length?'Pertahanan mengurangi serangan, paling rendah sampai nol.':'Tanpa pembela, satu pahlawan menerima semua luka.',e.i);
 clash([e],d||live()[0],atk(e)+S.extra,S.ignore?0:sum(live(),def),live());
 const remaining=d?life(d):0;
 if(d){fx('strike',e,0,d);let excess=Math.max(0,n-life(d));if(e.i===93)S.trollHit=d;yield* damage(d,n,e.name);S.trollHit=null;if(e.i===93&&excess)applyEffect(93,()=>threat(excess,e.name),'Wajib','Luka melebihi sisa nyawa. Selisihnya menaikkan ancaman.')}
 note(e.name+' menyerang · '+n+' luka.');
 if(S.sc===4)yield* soloCave.after(e,0,S,n,remaining,d&&n>=remaining);
 if(S.cfg.detail)yield* windowActions('Sesudah luka','Selesaikan aksi sebelum serangan berakhir.','Akhiri serangan',false,valid);
 if(!valid())return;
 if(e.i===81)applyEffect(81,()=>e.r++);
 if(e.i===96&&(priorRules()?wasBlank:e.sh.some(s=>!s.shadow_summary))&&S.fight.includes(e))applyEffect(96,()=>{pull(S.fight,e);e.eng=false;S.stage.push(e)})
 if(e.i===100)applyEffect(100,()=>S.progress=Math.max(0,S.progress-1));
 if(wolf&&!batchRules())clearShadows(e)
}
// Delayed shadows are tied to one attack. Resolve a fresh attack, including
// its own delayed effects, before resuming this queue.
function* afterShadows14(e,ctx,decide,log,repeat){
 const events=[];
 if(ctx.oathReturn)events.push({id:O.speed,label:C[O.speed].name,text:'Kembalikan '+e.name+' ke area ancaman.',run:function*(){
  if(S.fight.includes(e))oathReturn(e)
 }});
 for(let i=0;i<ctx.oathRepeat;i++)events.push({id:O.runners,label:C[O.runners].name,text:e.name+' menyerang lagi dengan bayangan baru.',run:repeat});
 delete ctx.oathRepeat;delete ctx.oathReturn;
 if(events.length&&enemies().includes(e))yield* forced13('Sesudah serangan',events,decide,log)
}
function* soloDelayed14(e){
 yield* afterShadows14(e,S,ask,note,function*(){
  if(!enemies().includes(e)||attackBlock(e))return;
  yield* discardShadows14([e],0,soloDecide14);
  yield* supportShadow(e,deal(e));yield* enemyAttack(e);
  yield* soloDelayed14(e)
 })
}
function* combat(){
 for(let e of [...S.fight].sort(orderEnemy))yield* supportShadow(e,deal(e));
 let riders=[];
 if(blockable().length||S.cfg.detail)yield* windowActions('Awal pertempuran','Gunakan aksi sebelum musuh menyerang.','Siap bertahan');
 while(blockable().length||(!batchRules()&&S.wolves.length)){
 let a=blockable(),wolf=!batchRules()&&!!S.wolves.length;
 let e=wolf?S.wolves.shift():a.length===1?a[0]:yield* pick('Urutan serangan','Pilih musuh yang menyerang lebih dulu.',a);
 yield* enemyAttack(e,wolf);
 if(batchRules())yield* soloDelayed14(e);
 else while(S.oathRepeat||S.oathReturn){
  const repeat=S.oathRepeat,back=S.oathReturn;
  delete S.oathRepeat;delete S.oathReturn;
  if(back&&S.fight.includes(e)){oathReturn(e);note(e.name+' kembali ke area ancaman.')}
  if(repeat&&S.fight.includes(e)&&!attackBlock(e)){
   note('Goblin Runners · '+e.name+' menyerang lagi.');
   clearShadows(e);
   yield* supportShadow(e,deal(e));yield* enemyAttack(e)
  }
 }
 S.attacking=null;if(wolf&&!S.ed.includes(e))riders.push(e)
 }
 let legal=()=>strikeTargets().concat(S.team.some(able)?pillarTargets(0):[]).filter(e=>!e.hit);
 while(true){
 if(enemies().length||pillarTargets(0).length)yield* windowActions('Serangan balasan','Siapkan penyerang atau perkuat seranganmu.',legal().length?'Pilih musuh':'Lanjutkan');
 if(!legal().length)break;
 let e=yield* pick('Pilih musuh','Tiap musuh boleh diserang satu kali. Gabungkan beberapa penyerang.',legal(),true,caveProjection);
 if(!e)break;
 let sel=[];
 while(true){
 let a=S.team.filter(h=>able(h)&&(S.fight.includes(e)||cavePillar(e)||h.i===8));
 let k=yield* previewChoice(ask('Pilih penyerang','Serang '+e.name+'. Pilih satu karakter atau lebih.',[opt(sel.length?'Serang':'Kembali',null),...pickCards(a)],'select',{job:'attack',enemy:e,sel}),{kind:'attack',enemy:e});
 if(!k)break;if(!pull(sel,k))sel.push(k)
 }
 if(sel.length){e.hit=true;yield* attack(e,sel)}
 }
 if(batchRules()){
  riders.push(...S.wolves.splice(0));
  yield* discardShadows14([...enemies(),...riders],0,soloDecide14)
 }else for(let e of enemies())clearShadows(e);
 if(effects15())expireBonuses('phase');
 if(timing13())yield* combatEnd13(ask,note,soloSniper13,reveal);
 else for(const e of S.stage.filter(by(94)))yield* soloSniper13(e);
 for(let e of riders){clean(e);S.enc.unshift(e);note('Wolf Rider kembali ke atas dek pertemuan setelah pertempuran.')}
}
function* refresh(...v){let [c,k,j]=v;return yield* caused('Pemulihan',do_refresh(...v),'Fase','Kartu yang lelah disiapkan kembali. Luka tidak pulih otomatis.')}
function* do_refresh(){
 for(let h of S.team){
 let n=count(h,79)*2;if(h.t&&n){
 if(h.r<n||!(yield* previewChoice(yes('Caught in a Web','Bayar '+n+' bekal dari '+h.name+' agar siap kembali.','Bayar'),{panel:'fixed',card:printedGear(79),host:h,cost:n}))){explain(C[79].name,'Berkelanjutan',[h.name+' tetap lelah. Biaya '+n+' bekal tidak dibayar.'],C[79].effect_summary,79);continue}
 applyEffect(79,()=>change(h,-n),'Biaya')}
 h.t=false
 }
 gear().forEach(a=>a.t=false);applyEffect('Pemulihan',()=>threat(1,'Pemulihan'),'Fase','Ancaman pemain naik 1 tiap ronde.');if(S.loc?.i===103)applyEffect(103,()=>threat(1,C[103].name));
 if(S.cfg.detail||S.hand.some(c=>c.i===24&&!reason(c))||abilities().some(c=>[19,35,9,11,29,31,27,10].includes(c.i)))yield* windowActions('Akhir ronde','Kartu kembali siap. Kamu masih bisa memakai aksi.','Ronde berikut');
 if(effects15()){
  pushCause('Akhir ronde','Durasi','Bonus fase dan ronde berakhir sebelum efek penutup.');
  expireBonuses('phase');expireBonuses('round');popCause()
 }
 for(let h of [...S.team]){
 if(h.temp||h.boost){
 let mix=h.boost;if(h.temp&&mix)mix=yield* ask('Beorn dan Sneak Attack','Pilih efek akhir fase yang berlaku lebih dulu.',[opt('Kembali ke tangan',false),opt('Kocok ke dek',true)]);
 yield* caused(mix?45:24,leave(h,mix?'shuffle':'return'),'Akhir fase');continue
 }
 if(h.i===72)yield* caused(72,leave(h,'discard'),'Akhir ronde','Gandalf meninggalkan permainan pada akhir ronde.');
 if(timing13())continue;
 if(has(h,116))applyEffect(116,()=>threat(2,C[116].name));
 if(has(h,117))yield* caused(117,damage(h,1))
 }
 if(timing13())yield* roundEnd13(ask,note,(_,n,t)=>threat(n,t),damage);
 if(S.paths)soloPaths.endRound();
 pushCause('Akhir ronde','Durasi','Bonus ronde seperti Forest Spider dan Mendor’s Support berakhir.');for(let c of board().concat(gear()))Object.assign(c,{used:false,done:false,hit:false,rush:0,support:0});
 popCause();cue('refresh');checkpoint12(null);S.round++;beginRound12(0);S.allyPlayed=false;S.support=false
}
function init(cfg){
 let {d,sc,easy,camp,seed}=cfg;
 S={cfg,seed,uid:0,d,sc,easy,round:1,phase:0,team:[],dead:[],stage:[],fight:[],hand:[],log:[],fx:[],enc:[],bin:[],ed:[],victory:[],iron:[],wolves:[],q:[118,122,125,O.raid,B.dark][sc],bonus:0,progress:0,setting:true,campaign:!!camp};
 S.team=heroSet(cfg).map(card);S.threat=sum(S.team,h=>h.threat_cost)+(camp?.penalty||0);
 if(easy)S.team.forEach(c=>c.r++);
 S.deck=listFor(cfg).map(card);
 if(camp&&!camp.mini&&camp.include!==false&&(sc||camp.support))S.deck.push(card(132));
 shuffle(S.deck);draw(6);
 C.forEach((c,i)=>{if(c.type!=='Quest'&&data.meta.encounter_decks[scenarios[sc]].sets.includes(c.encounter_set)){
 let copies=easy?c.easy:c.copies;
 for(let j=0;j<copies;j++)S.enc.push(card(i))
 }});
 if(sc===3)prepareOath();
 if(sc===4)prepareCaves();
 if(data.paths)initPaths(camp,sc);
 if(camp?.burden)S.enc.push(card(camp.burden));
 if(!sc){for(let i of [87,90])S.stage.push(pull(S.enc,S.enc.find(by(i))))}
 if(sc===2)S.enc=S.enc.filter(c=>c.i!==109&&!objective(c));
 shuffle(S.enc);
}
function* setup(...v){let [c,k,j]=v;return yield* caused('Persiapan skenario',do_setup(...v),'Aturan',undefined)}
function* do_setup(){
 let camp=S.cfg.camp;
 if(S.paths)yield* soloPaths.setup();
 if(yield* ask('Tangan awal','Simpan enam kartu ini atau tukar semuanya satu kali sebelum memulai.',[opt('Mulai bermain',false),opt('Tukar semua kartu',true)],'start')){
 S.deck.push(...S.hand.splice(0));shuffle(S.deck);draw(6);
 yield* ask('Tangan baru','Enam kartu pengganti sudah siap. Setiap pahlawan akan mendapat 1 bekal dan kamu menarik 1 kartu.',[opt('Mulai bermain',false)],'start')}
 if(camp&&!camp.mini&&S.sc<3){
 if(S.sc<2)S.team.push(card(131));else{
 for(let [i,h] of camp.items||[]){let x=heroes().find(by(h));if(x)x.a.push(card(i))}
 yield* attach(yield* previewChoice(pick('Appointed by Fate','Pilih penerima tambahan 1 bekal per ronde.'+fateHint(camp),heroes()),{panel:'equip',card:printedGear(134)}),card(134));S.team.push(card(131))}
 }
 if(S.sc===1){
 yield* reveal();
 if(!enemies().some(by(93))){let c=S.enc.find(by(93));if(c){S.stage.push(pull(S.enc,c));shuffle(S.enc)}}
 }
 if(S.sc===2){
 for(let i of [115,116,117]){let o=card(i);S.stage.push(o);yield* reveal(o)}
 let a=heroes();S.prison=pull(S.team,a.find(by(camp?.prison))||a[Math.floor(rand()*a.length)]);note(S.prison.name+' ditawan.')
 if(camp){let m=S.team.find(by(131));if(m){S.mendor=pull(S.team,m);note('Mendor juga ditawan. Ambil objektif pertama untuk membebaskannya.')}note('Kartu yang melekat pada '+S.prison.name+' tidak aktif selama ia ditawan.')}
 }
 if(S.paths)soloPaths.afterHands();
 if(S.sc===4)yield* soloCave.setup();
 S.setting=false;note(scenarios[S.sc]+' · '+deckTitle(S.cfg))
}
// Rebuilt by deterministic replay. Keep derived, public history outside S,
// the option stream and the save file. Each frame contains numbers, not cards.
const roundBooks12=new WeakMap();
function roundPoint12(){
 const players=(S.players||[S]).map((s,p)=>{
  const team=S.players?S.team.filter(c=>c.ctrl===p):S.team;
  return {threat:s.threat,out:!!s.out,resources:sum(team.filter(c=>c.type==='Hero'),c=>c.r),
   heroes:team.filter(c=>c.type==='Hero').map(c=>({id:c.u,i:c.i,r:c.r,d:c.d})),allies:team.filter(c=>c.type!=='Hero').length}
 });
 return {players,q:S.q,...(S.sc===4?{target:goal()}:{}),progress:S.progress,location:S.loc&&{i:S.loc.i,p:S.loc.p},first:S.first}
}
function beginRound12(phase){
 const book=roundBooks12.get(S)||[];
 roundBooks12.set(S,book);
 book.push({round:S.round,phase,start:roundPoint12(),steps:[],events:[]})
}
function checkpoint12(next){
 const r=roundBooks12.get(S)?.at(-1);
 if(!r||next===r.phase)return;
 const point=roundPoint12();
 r.steps.push({phase:r.phase,point});
 if(next===null)r.end=point;
 else r.phase=next
}
function roundEvent12(type,c,n,source=''){
 const r=roundBooks12.get(S)?.at(-1);
 if(!r||!n&&type!=='resolve')return;
 r.events.push({phase:r.phase,type,i:c.i,p:c.ctrl,n,source})
}
function noteRoundDamage12(c,n,source){
 if(S.team.includes(c))roundEvent12('wound',c,n,source);
 else if(c.type==='Enemy'&&life(c)<=0)roundEvent12('kill',c,1,source)
}

const soloPaths=data.paths&&pathRules({
 players:()=>[0],seat:()=>S,log:note,pick:(_, ...args)=>pick(...args),yes:(_, ...args)=>yes(...args),
 choice:(_,title,desc,a,b)=>ask(title,desc,[opt(a,true),opt(b,false)]),make:i=>card(i),attach,detach,hit:damage,heal,progress,draw:(_,n)=>draw(n),reveal,raise:(_,n,t)=>threat(n,t)
});
const soloCave=data.caves&&caveRules({
 mendor:()=>mendorResponse(()=>[0],()=>yes('Mendor','Siapkan Mendor dan tarik 1 kartu?'),(_,n)=>draw(n)),
 players:()=>[0],seat:()=>S,log:note,pick:(_, ...args)=>pick(...args),yes:(_, ...args)=>yes(...args),
 choose:(_,title,desc,options)=>ask(title,desc,options.map(([name,v])=>opt(name,v))),
 attach,enter:(_,x)=>enter(x,[]),leave:h=>leave(h,'discard'),progress,reveal,hit:damage,
 raise:(_,n,title)=>threat(n,title),finish
});
const soloOath=data.oath&&oathRules({
 players:()=>[0],seat:()=>S,log:s=>note(s),pick:(_, ...args)=>pick(...args),yes:(_, ...args)=>yes(...args),
 engage:e=>engage(e),hit:damage,discard:h=>leave(h,'discard'),remove:removeField,advance:check,progress,
 enter:(_,x,bin)=>enter(x,bin),draw:(_,n)=>draw(n),raise:(_,n,title)=>threat(n,title),reveal
});
// The renderer still addresses the table as S. Bind that name only for the
// synchronous step being resumed. Detached sessions restore both the displayed
// board and its scene subscription, even if a card handler throws.
function runTable(config,driver,detached){
 const {init,opening,watch,paths,...round}=driver;
 const turns=engineCore.runGame({
  ...round,
  initialize(){init(config);beginRound12(-1)},
  setup:function*(){yield* opening(config)},
  after:{...round.after,5:[...(round.after?.[5]||[]),function*(){if(S.sc===4&&!timing13())yield* watch()}]},
  ending:error=>!!S.end&&error===S.end,
  resolve:function*(){if(S.paths)yield* paths.resolve()}
 });
 return engineCore.createSession(turns,(state,step)=>{
  const previous=S,listener=sceneListener;
  let completed=false;
  try{
   S=state;
   if(detached)sceneListener=null;
   const result=step();
   completed=true;
   return {state:S,result}
  }finally{
   if(detached||!completed)S=previous;
   sceneListener=listener
  }
 })
}

// Separate configuration identities also keep replay rule versions independent.
function openSession(config,bookmark){
 const copy=JSON.parse(JSON.stringify(config));
 markSession(copy,bookmark);
 const session=(copy.seats?coop.game:game)(copy,true);
 session.next();
 return {
  viewFor:session.viewFor,
  respond(seat,index){session.respond(seat,index)}
 }
}

function game(cfg,detached=false){
 return runTable(cfg,{
  init,transition:phase,order:()=>[0],live:()=>true,
  opening:function*(){
   if(cfg.explain){Object.assign(S,{tracing:true,traces:[],batch:0,causes:[]});traceChanges()}
   if(S.threat>=50)threat(0);
   yield* setup()
  },
  resources:function*(){
   applyEffect('Bekal ronde '+S.round,()=>{for(let h of heroes())change(h,1);draw(1)},'Fase','Setiap pahlawan aktif mendapat 1 bekal. Pemain menarik 1 kartu.');
   for(let h of heroes())if(has(h,134))applyEffect(134,()=>change(h,1))
  },
  plan:()=>windowActions('Persiapan',()=>S.hand.some(c=>!reason(c))?'Pilih kartu berpendar untuk dimainkan. Bekal yang tersisa bisa disimpan.':'Tidak ada kartu tangan yang bisa dimainkan. Periksa kemampuan atau lanjut ke misi.','Lanjut ke misi',true),
  quest,travel,encounter,combat,refresh,
  after:cfg.detail?{
   0:[()=>windowActions('Akhir fase bekal','Gunakan aksi sebelum fase Persiapan.','Ke persiapan')],
   2:[()=>windowActions('Akhir misi','Pakai aksi sebelum melanjutkan perjalanan.','Lanjutkan')],
   3:[()=>windowActions('Usai perjalanan','Pakai aksi sebelum pertemuan.','Lanjutkan')],
   4:[()=>windowActions('Akhir pertemuan','Gunakan aksi sebelum bayangan dibagikan.','Ke pertempuran')]
  }:{},
  watch:()=>soloCave.watch(),paths:soloPaths
 },detached)
}

// Kampanye normal. State of a won scenario is immutable during preparation.
function chronicleId(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)}
function freshCamp(ids,id,legacy=false){
 validateHeroes(ids);
 return {id,heroes:[...ids],fallen:[],penalty:0,items:[],log:[],legacy,support:legacy,burden:null,prison:null}
}
function conclude(state=S){
 if(!state.cfg.camp||!state.end?.win)throw Error('Selesaikan skenario ini dahulu.');
 const cfg=state.cfg,sc=state.sc,base=heroSet(cfg),dead=state.dead.map(c=>c.i),live=state.team.filter(c=>c.type==='Hero');
 let camp={...freshCamp(base,cfg.camp.id),...cfg.camp};
 if((camp.log||[]).length!==chapterNo(camp,sc)-1)throw Error('Urutan bab tidak sesuai dengan jurnal.');
 camp.fallen=[...new Set([...camp.fallen,...dead])];
 camp.items=camp.items.filter(([,id])=>!camp.fallen.includes(id));
 let gained=[];
 if(darkChapter(camp,sc))gained=pathResolution(state,camp);
 else if(sc===0){
 camp.burden=state.q===121?135:136;camp.support=true;
 gained=[132,camp.burden]
 }else if(sc===1){
 camp.items=live.flatMap(h=>h.a.filter(permanent).map(a=>[a.i,h.i]));
 const wounded=live.filter(h=>h.d===Math.max(...live.map(c=>c.d)));
 const next=engineCore.nextSeed(state.seed);
 camp.prison=wounded[Math.floor(next/4294967296*wounded.length)].i;
 camp.tied=wounded.length>1;gained=camp.items.map(x=>x[0])
 }else{
 if(!camp.full)camp.completed=true;
 camp.reward=state.team.some(by(131))||!!state.mendor;
 if(camp.reward)gained.push(131)
 }
 let points=state.threat+sum(state.dead,c=>c.threat_cost)+sum(live,h=>h.d)+10*(state.round-1)-sum(state.victory,c=>c.victory_points||0);
 const chapter={sc,round:state.round,threat:state.threat,points,dead,gained,heroes:[...base],penalty:camp.penalty,stage:state.q,injuries:live.map(h=>[h.i,h.d]),cards:listFor(cfg).length,attempt:cfg.attempt||1};
 if(state.paths){if(!darkChapter(camp,sc))camp.paths=structuredClone(state.paths);chapter.paths=structuredClone(camp.paths)}
 camp.log=[...camp.log,chapter];
 let ids=base.map(i=>dead.includes(i)?null:i),fallback=[];
 for(let j=0;j<3;j++)if(ids[j]===null&&sc+1<campaignEnd(camp)&&!heroIds.some(i=>!pool132.has([...camp.fallen,...ids,...base],i))){
 let id=base[j];ids[j]=id;camp.fallen=camp.fallen.filter(i=>i!==id);fallback.push(id)
 }
 return {camp,ids,fallback,sc:sc+1,base:[...base],list:[...listFor(cfg)],name:cfg.customName||'Dek rombongan',easy:cfg.easy,detail:!!cfg.detail}
}
function eligible(r,j){
 const hero=r.base[j],dead=r.camp.fallen.includes(hero);
 const swapped=r.ids.some((h,k)=>k!==j&&!r.camp.fallen.includes(r.base[k])&&h!==r.base[k]);
 if(!dead&&(swapped||r.fallback.includes(hero)))return [];
 return heroIds.filter(i=>!pool132.has(r.camp.fallen,i)&&!pool132.has(r.ids,i)&&(!pool132.has(r.base,i)||i===hero))
}
function chooseMember(r,j,i){
 if(!eligible(r,j).includes(i))throw Error('Pahlawan ini tidak tersedia untuk posisi tersebut.');
 r.ids[j]=i
}
function penaltyFor(r){
 return r.camp.penalty+r.ids.filter((id,j)=>id!==null&&id!==r.base[j]).length+r.fallback.length
}
function nextConfig(r,seedValue){
 if(r.sc<1||r.sc>=campaignEnd(r.camp)||r.camp.log.length!==chapterNo(r.camp,r.sc)-1)throw Error('Bab tujuan tidak valid.');
 validateHeroes(r.ids);
 if(r.ids.some(id=>pool132.has(r.camp.fallen,id)))throw Error('Pahlawan gugur tidak boleh kembali.');
 const voluntary=r.ids.filter((i,j)=>i!==r.base[j]&&!r.camp.fallen.includes(r.base[j]));
 if(voluntary.length>1||r.ids.some((id,j)=>id!==r.base[j]&&pool132.has(r.base,id)))throw Error('Hanya satu pahlawan yang boleh diganti secara sukarela.');
 const camp={...r.camp,heroes:[...r.ids],penalty:penaltyFor(r)};
 // If the recorded prisoner retired, keep the original log and use the normal random draw.
 return setupRoster({party:[...r.ids],camp,sc:r.sc,build:'custom',list:[...r.list],customName:r.name,easy:r.easy,detail:r.detail,attempt:1,seed:seedValue})
}


// Two to four seats share the encounter board. owner is immutable, ctrl follows control.
const coop=(()=>{
const seat=p=>S.players[p],live=p=>seat(p)&&!seat(p).out,order=(from=S.first)=>engineCore.playerOrder(S.players,from),
 next=p=>order(p+1)[0],others=p=>order().filter(j=>j!==p),
 label=p=>'Pemain '+(p+1),mine=(p,list=S.team)=>list.filter(c=>c.ctrl===p),
 ownH=p=>mine(p,heroes()),foes=p=>mine(p,S.fight),free=p=>mine(p,ready()),who=c=>c.ctrl==null?'':label(c.ctrl),
 piece=(i,p)=>engineCore.forSeat(card(i),p),toss=c=>{clean(c);c.ctrl=c.owner;if(c.owner!=null)seat(c.owner).bin.push(c);else S.ed.push(c)},
 tell=(s,i)=>{S.log.push({msg:s,i,r:S.round,p:S.phase});if(S.log.length>500)S.log.shift()},
 choose=engineCore.option,skip=(t='Lewati')=>choose(t,null),
 options=(a,f)=>a.map(c=>choose(c.name,c,c,f?f(c):[who(c),c.hit_points?life(c)+' nyawa':'',c.type==='Hero'?c.r+' bekal':''].filter(Boolean).join(' · '))),
 blocked=c=>!able(c),active=()=>S.team.concat(field()),unique=c=>engineCore.canEnterUnique(c,active().concat(gear())),
 encounter=i=>i>=73&&i<=117,stock=(p,c)=>ownH(p).filter(h=>match(h,c.sphere)),funds=(p,c)=>sum(stock(p,c),h=>h.r),
 canPay=(p,c)=>stock(p,c).length&&funds(p,c)>=(c.cost==='X'?1:c.cost),
 win=(ok,msg)=>{S.end={win:ok,msg};throw S.end};
function* ask(p,title,desc,opts,extra={}){
 if(!opts.length||!live(p))return null;
 return yield* decision({p,title,desc,opts,...extra})
}
function* pick(p,title,desc,a,pass=false,f){
 if(!a.length)return null;
 return yield* ask(p,title,desc,[...options(a,f),...(pass?[skip()]:[])],{mode:'target'})
}
function* yn(p,t,d,yes='Gunakan'){return yield* ask(p,t,d,[choose(yes,true),skip()])}
function* player(p,c,allowed=order()){
 if(allowed.length===1)return allowed[0];
 return yield* ask(p,c.name,'Pilih pemain yang menerima efek.',allowed.map(j=>choose(label(j),j,null,seat(j).threat+' ancaman · '+seat(j).hand.length+' kartu tangan')))
}
function init2(config){
 const n=config.seats.length;
 if(n<2||n>4||!Number.isInteger(config.first)||!config.seats[config.first]||!pool132.distinct(config.seats.flatMap(x=>x.ids)))throw Error('Setiap pemain perlu tiga pahlawan berbeda.');
 const {sc,first,easy,camp,seed}=config;
 S={cfg:config,sc,seed,first,uid:0,easy,round:1,phase:0,setting:true,team:[],fight:[],stage:[],enc:[],ed:[],victory:[],players:[],log:[],bonus:0,q:[118,122,125,O.raid,B.dark][sc],progress:0,campaign:!!camp};
 config.seats.forEach(({ids,list,support},p)=>{
 if(!deckStatus(ids,list).ready)throw Error('Dek '+label(p)+' belum siap.');
 let a=ids.map(i=>piece(i,p));for(let h of a)h.r=+easy;S.team.push(...a);
 const deck=list.map(i=>piece(i,p));if(!camp?.mini&&camp?.support&&support!==false)deck.push(piece(132,p));
 shuffle(deck);S.players.push({deck,hand:deck.splice(0,6),dead:[],bin:[],iron:[],threat:sum(a,c=>c.threat_cost)+(camp?.penalty||0)+(camp?.personal?.[p]||0)})
 });
 for(let i=sc===4?O.troop:sc===3?O.spiders:73;i<=(sc===4?B.eyes:sc===3?O.arrows:117);i++){
 if(C[i].type==='Quest')continue;
 let c=C[i];if(!data.meta.encounter_decks[scenarios[sc]].sets.includes(c.encounter_set)||sc===2&&(i===109||i>=115))continue;
 for(let j=0;j<(easy?c.easy:c.copies);j++)S.enc.push(card(i))
 }

 if(sc===3)prepareOath();
 if(sc===4)prepareCaves();
 if(data.paths)initPaths(camp,sc);
 if(camp?.burden)S.enc.push(card(camp.burden));shuffle(S.enc)
}
function draw2(p,n){
 let s=seat(p);if(!live(p))return;
 const result=engineCore.drawOutcome(n,S.loc?.i,s.iron.length);
 if(result==='none')return;
 if(result==='blocked')return tell('Enchanted Stream menghalangi tarikan '+label(p)+'.',86);
 if(result==='discard'){toss(s.iron.pop());return tell(effects15()?'Iron Shackles dibuang sebagai pengganti tarikan '+label(p)+'.':'Iron Shackles membatalkan tarikan '+label(p)+'.',112)}
 let a=s.deck.splice(0,n);s.hand.push(...a);if(a.length)cue('draw',null,a.length);tell(label(p)+' menarik '+a.length+' kartu.')
}
function changeFirst(n){
 S.first=n;let m=S.team.find(by(131));if(m)engineCore.changeControl(m,n)
}
function eliminate(p){
 if(!live(p))return;let s=seat(p);s.out=true;tell(label(p)+' tereliminasi. Musuh kembali ke area ancaman.');
 s.threat=50;
 if(!order().length)win(false,'Semua pemain tereliminasi.');
 if(S.first===p)changeFirst(next(p));
 if(S.prison?.ctrl===p){let h=S.prison;S.prison=null;for(let a of h.a.splice(0))drop(a);s.dead.push(h);S.lostPrisoner=true;tell('Tawanan ikut tereliminasi. Syarat tahap kedua tak bisa dipenuhi. Gunakan Menu untuk mengulang skenario.')}
 for(let e of foes(p)){pull(S.fight,e);clearShadows(e);e.ctrl=null;S.stage.push(e)}
 for(let h of mine(p)){for(let a of h.a.splice(0))drop(a);pull(S.team,h);if(h.type==='Hero')s.dead.push(h);else toss(h)}
 for(let h of active())for(let a of h.a.filter(c=>c.ctrl===p)){pull(h.a,a);drop(a)}
 for(let a of s.iron.splice(0))toss(a);for(let a of s.hand.splice(0))toss(a);for(let a of s.deck.splice(0))toss(a)
}
function threat2(p,n,why,defer=false){
 if(!live(p)||!n)return;const s=seat(p),old=s.threat;s.threat=Math.max(0,s.threat+n);
 roundEvent12('threat',{ctrl:p},s.threat-old,why);
 tell(why+' · '+label(p)+' · Ancaman '+old+' → '+s.threat);if(!defer&&s.threat>=50)eliminate(p)
}
function heal2(c,n){let v=Math.min(n,c.d);c.d-=v;roundEvent12('heal',c,v);if(v)cue('heal',c,v);if(v)tell(c.name+' pulih '+v+' luka.')}
function drop(a){
 if(objective(a)){if(effects15())clean(a);a.ctrl=null;S.stage.push(a)}
 else if(!permanent(a))toss(a)
}
function* detach2(a){
 for(let s of S.players)if(pull(s.iron,a)){toss(a);return}
 let h=active().find(c=>c.a.includes(a));if(!h||permanent(a))return;
 pull(h.a,a);tell(a.name+' dilepas dari '+h.name+'.',a.i);drop(a);
 if(S.team.includes(h)&&life(h)<=0)yield* leave2(h,'dead')
}
function* attach2(h,a){
 if(!h||!active().includes(h))return;
 h.a.push(attachmentForm(a));if(S.team.includes(h))engineCore.changeControl(a,h.ctrl);
 tell(a.name+' terpasang pada '+h.name+'.',a.i);
 if(h.a.filter(restricted).length>2)yield* detach2(yield* previewChoice(pick(h.ctrl,'Batas Restricted','Maksimal dua. Pilih yang dilepas.',h.a.filter(restricted)),{panel:'drop',host:h,card:a}))
}
function* pay2(p,c,n=c.cost){
 if(!n)return;
 const pool=paymentPool(c,p);
 let first=null;
 if(c.i!==50&&pool.length>1&&sum(pool,h=>h.r)>n){
 let h=yield* previewChoice(ask(p,'Bayar '+n+' bekal',c.name+' · Pilih sumber atau gunakan pembayaran otomatis.',[choose('Bayar otomatis',null),...options(pool),choose('Atur tiap bekal','manual')]),{panel:'pay',card:c,pool,cost:n,payer:p});
 if(h==='manual'){while(n-->0){let a=pool.filter(x=>x.r),x=a.length===1?a[0]:yield* previewChoice(pick(p,'Pilih sumber bekal',c.name+' · Sisa '+(n+1)+' bekal.',a),{panel:'manual',card:c,pool,remaining:n+1});x.r--}return}
 first=h;
 }
 const plan=paymentPlan(pool,n,false,first,c.i===50);
 if(sum(plan,x=>x)!==n)throw Error('Bekal tidak mencukupi');
 pool.forEach((h,i)=>h.r-=plan[i])
}
function* response2(i,msg,allowed=order()){
 for(let p of allowed){
 let c=seat(p).hand.find(by(i));if(!live(p)||!c||!canPay(p,c))continue;
 if(yield* previewChoice(yn(p,c.name,msg+' · Bayar '+c.cost+' bekal?'),{panel:'response',card:c})){
 yield* pay2(p,c);toss(pull(seat(p).hand,c));tell(label(p)+' memainkan '+c.name+'.',i);return true
 }
 }return false
}
function* leave2(c,why='dead',troll=false,batch=false){
 if(!S.team.includes(c))return;
 let p=c.ctrl,s=seat(p),hero=c.type==='Hero',dead=why==='dead',scar=mine(p,gear()).filter(by(137)).length;
 if(dead)roundEvent12('lost',c,1);
 tell(c.name+(dead?' gugur.':' meninggalkan permainan.'));
 if(!batch&&c.i===131&&S.sc<2)win(false,'Mendor meninggalkan permainan.');
 for(let a of c.a.splice(0))drop(a);pull(S.team,c);clean(c);c.ctrl=c.owner;
 if(hero){s.dead.push(c);if(!batch&&!ownH(p).length&&S.prison?.ctrl!==p)eliminate(p)}
 else if(c.i!==131){
 if(why==='hand')seat(c.owner).hand.push(c);
 else if(why==='shuffle'){let d=seat(c.owner).deck;d.push(c);shuffle(d)}
 else toss(c)
 }
 if(batch)return;
 if(dead&&scar)threat2(p,scar,'Scarred');
 if(dead&&troll&&S.sc===1&&S.campaign&&!S.scar){S.scar=true;
 for(let j of order())yield* attach2(yield* previewChoice(pick(j,'Scarred','Hill Troll menghancurkan karakter. Pilih pemakai.',ownH(j)),{panel:'equip',card:printedGear(137)}),card(137))}
 if(timing13()){
  const queue=[];
  if(dead)for(const h of heroes())for(const a of h.a.filter(by(56)))queue.push({
   id:56,p:h.ctrl,label:a.name+' · '+h.name,text:'Tambahkan 1 bekal kepada '+h.name+'?',run:function*(){h.r++;tell(h.name+' mendapat 1 bekal.',56)}
  });
  if(hero&&trait(c,'Dwarf')&&live(p)){
   const b=s.hand.find(by(18));
   if(b&&unique(b))queue.push({id:18,p,text:'Masukkan Brok tanpa membayar?',run:function*(){yield* enter2(p,pull(s.hand,b))}})
  }
  if(!hero&&live(p)&&S.loc?.i!==86)for(const j of order())for(const a of seat(j).hand.filter(by(25)))queue.push({
   id:25,p:j,text:'Bayar 1 bekal agar '+label(p)+' menarik 2 kartu?',preview:{panel:'response',card:a},
   when:()=>s.deck.length&&seat(j).hand.includes(a)&&canPay(j,a),run:function*(){
    yield* pay2(j,a);toss(pull(seat(j).hand,a));draw2(p,2)
   }
  });
  return yield* priority13('Karakter meninggalkan permainan',queue)
 }
 if(dead)for(let h of heroes())for(let a of h.a.filter(by(56)))if(yield* yn(h.ctrl,a.name,'Tambahkan 1 bekal kepada '+h.name+'?')){h.r++;tell(h.name+' mendapat 1 bekal.',56)}
 if(hero&&trait(c,'Dwarf')&&live(p)){
 let b=s.hand.find(by(18));if(b&&unique(b)&&(yield* yn(p,b.name,'Masukkan Brok tanpa membayar?')))yield* enter2(p,pull(s.hand,b))
 }
 if(!hero&&live(p)&&S.loc?.i!==86)while(s.deck.length&&(yield* response2(25,label(p)+' menarik 2 kartu.')))draw2(p,2)
}
function* remove2(c,batch=false){
 clearShadows(c);for(let a of [...c.a])yield* detach2(a);
 if(S.loc===c){cue('explore',c);S.loc=null}pull(S.stage,c);pull(S.fight,c);
 for(let o of S.stage)if(o.guard===c)o.guard=null;
 c.ctrl=null;clean(c);
 if(c.victory_points)S.victory.push(c);
 else if(c.i===138)toss(c.backing);
 else discardEncounter(c);
 if(c.i===77)for(let j of order()){let s=seat(j);if(s.deck.length&&(yield* yn(j,c.name,'Cari satu dari lima kartu teratas?'))){
 let k=yield* pick(j,c.name,'Ambil 1 kartu. Dek akan dikocok.',s.deck.slice(0,5));s.hand.push(pull(s.deck,k));shuffle(s.deck)}}
 if(!batch)yield* teamValor14(c)
}
function* teamValor14(c){
 if(c.i===93&&S.campaign&&S.sc===1)for(let j of order()){
 if(!valorAvailable())break;
 let h=yield* previewChoice(pick(j,'Valor','Pilih pahlawan yang menerima Valor.',ownH(j).filter(x=>!has(x,133)),true),{panel:'equip',card:printedGear(133)});if(h)yield* attach2(h,takeValor())}
}
function* hurt2(c,n,troll=false,source=''){
 if(c&&caveChiefSafe(c)){tell('Goblin Chieftain tidak bisa dilukai sampai tahap IV mencapai 8 kemajuan.',B.chief);return false}
 if(!c||n<=0||!active().includes(c)&&c!==S.wolf)return false;
 markTeamWound(c,n,source);
 if(cavePillar(c))return false; // Valor can wound the pillar, but only exploration removes it.
 if(life(c)<=0){
 if(S.team.includes(c))yield* leave2(c,'dead',troll);
 else if(c===S.wolf){S.wolf=null;if(!priorRules())yield* remove2(c)}
 else{yield* remove2(c);if(c.i===75&&S.q===120)win(true,'Ungoliant’s Spawn dikalahkan.');yield* advance()}
 return true
 }
 if(c.i===2&&(yield* yn(c.ctrl,'Glóin','Tambahkan '+n+' bekal karena luka yang diterima?'))){c.r+=n;roundEvent12('response',c,n);tell('Glóin mendapat '+n+' bekal.',2)}
 return false
}
function markTeamWound(c,n,source){
 c.d+=n;noteRoundDamage12(c,n,source);cue('hurt',c,n);tell(c.name+' menerima '+n+' luka · '+Math.max(0,life(c))+' nyawa tersisa.')
}
function* responsesTeam14(losses,gloin,n){
 const queue=[];
 if(gloin)queue.push({id:2,p:gloin.ctrl,text:'Tambahkan '+n+' bekal setelah menerima luka?',run:function*(){
  gloin.r+=n;roundEvent12('response',gloin,n);tell('Glóin mendapat '+n+' bekal.',2)
 }});
 for(const {c} of losses)for(const h of heroes())if(has(h,56)){
  queue.push({id:56,p:h.ctrl,label:C[56].name+' · '+c.name,text:'Tambahkan 1 bekal kepada '+h.name+'?',run:function*(){h.r++}})
 }
 const controllers=[...new Set(losses.filter(x=>!x.hero&&live(x.p)).map(x=>x.p))];
 for(const p of order()){
  const s=seat(p);
  if(losses.some(x=>x.p===p&&x.hero&&trait(x.c,'Dwarf'))){
   const b=s.hand.find(by(18));
   if(b&&unique(b))queue.push({id:18,p,text:'Masukkan Brok tanpa membayar?',run:function*(){yield* enter2(p,pull(s.hand,b))}})
  }
  for(const a of s.hand.filter(by(25)))for(const j of controllers)queue.push({
   id:25,p,label:a.name+' · '+label(j),text:'Bayar 1 bekal agar '+label(j)+' menarik 2 kartu?',preview:{panel:'response',card:a},
   when:()=>live(j)&&seat(j).deck.length&&S.loc?.i!==86&&s.hand.includes(a)&&canPay(p,a),
   run:function*(){yield* pay2(p,a);toss(pull(s.hand,a));draw2(j,2)}
  })
 }
 yield* priority13('Respons setelah luka serentak',queue)
}
function* splash2(a,n=1,source='Efek kartu'){
 if(!batchRules()||a.length<2){for(const c of [...a])yield* hurt2(c,n,false,batchRules()?source:'');return}
 yield* simultaneous14(a,n,source,{
  log:tell,wound:markTeamWound,leave:c=>leave2(c,'dead',false,true),remove:c=>remove2(c,true),end:win,
  eliminate:()=>{for(const p of order())if(!ownH(p).length&&S.prison?.ctrl!==p)eliminate(p)},
  order,raise:threat2,decide:ask,advance,valor:teamValor14,responses:responsesTeam14
 })
}

function* exhaust2(p,n,t){
 while(n--&&free(p).length){let c=yield* pick(p,t,'Pilih karakter yang dilelahkan.',free(p));if(c)c.t=true}
}
function* engage2(e,p){
 if(!live(p))return;
 pull(S.stage,e);pull(S.fight,e);S.fight.push(e);e.ctrl=p;cue('engage',e);tell(e.name+' menghadapi '+label(p)+'.',e.i);
 if(e.i===87){e.rush=(e.rush||0)+1;tell('Forest Spider mendapat +1 serangan hingga akhir ronde.',87)}
 if(e.i===74)yield* hurt2(yield* pick(p,e.name,'Berikan 5 luka pada 1 pahlawan.',ownH(p)),5);
 if(e.i===135)yield* exhaust2(p,2,e.name);
 if(e.i===M.stalk)teamPaths.stalk();
 if(sharedGoblins())yield* teamOath.engaged(e,p)
}
function orc2(p){let b=seat(p).deck.shift();if(b){let e=card(138);e.backing=b;e.ctrl=p;S.fight.push(e);tell('Orc Guard menghadapi '+label(p)+'.')}}
function* progress2(n,l){
 if(n<=0)return;let loc=l||S.loc,exploredTrail=false;
 if(loc){let v=locationShare(loc,n);loc.p+=v;roundEvent12('loc',loc,v);n-=v;tell(loc.name+' · +'+v+' kemajuan.');
 if(loc.p>=loc.quest_points){yield* remove2(loc);
  if(S.sc===4){yield* teamCave.explored(loc);if(cavePillar(loc))return}
  exploredTrail=loc.i===O.trail}if(l&&!exploredTrail)return}
 if(!l&&n&&S.sc===4){
  const allowed=allowedProgress(n);
  if(n>allowed)tell(S.cave.lost?'Lost in the Dark · kemajuan misi dicegah.':S.q===B.chasm?'The Chasm · selesaikan Cracked Pillar.':'Collapsed Mine · maksimal 4 kemajuan misi per ronde.');
  n=allowed;countCaveProgress(n)
 }
 if(!l&&n&&takesProgress()){
 S.progress+=n;roundEvent12('quest',{i:S.q},n);cue('progress',null,n);tell(C[S.q].name+' · +'+n+' kemajuan.');

 if(S.q===126&&S.prison&&(yield* yn(S.first,'Bebaskan tawanan',S.prison.name+' menerima 1 luka. Nazgûl akan datang.','Bebaskan'))){
 let h=S.prison;S.prison=null;S.team.push(h);yield* hurt2(h,1);S.stage.push(card(109));tell('Tawanan bebas. Nazgûl muncul.',109)}
 yield* advance()
 }
 if(exploredTrail)yield* teamOath.trail()
}
function* advance(){
 if(S.sc===4)return yield* teamCave.next();
 let q=S.q;if(S.setting||oathBlocked()||S.progress<goal()||q===120||q===124&&enemies().length||q===122&&enemies().some(by(93))||q===121&&enemies().some(by(75))||q===125&&!held()||q===126&&(held()<3||S.prison||S.lostPrisoner)||q===127&&enemies().some(by(109)))return;
 if([121,124,127,O.rear].includes(q))win(true,'Kalian menuntaskan '+scenarios[S.sc]+'.');
 function* mendorAfterStage(){
 let m=S.team.find(by(131));
  if(m?.t&&(yield* yn(m.ctrl,m.name,'Siapkan Mendor agar tiap pemain menarik 1 kartu?'))){m.t=false;for(let p of order())draw2(p,1)}
 }
 const fork=timing13()&&q===119;
 if(!fork)yield* mendorAfterStage();
 S.q=q===119?(rand()<.5?120:121):q+1;S.progress=0;cue('quest',C[S.q]);tell('Tahap baru · '+C[S.q].name,S.q);
 if(S.sc===3)yield* teamOath.stage();
 if(S.q===120)for(let p of order()){
 let a=[...S.enc,...S.ed].filter(c=>trait(c,'Spider')).sort((a,b)=>Number(b.i===75)-Number(a.i===75));
 let e=yield* pick(p,'Pilih laba-laba','Pilih dari dek atau buangan pertemuan. Kalahkan Ungoliant’s Spawn untuk menang.',a.filter((c,j)=>a.findIndex(by(c.i))===j));
 if(e){pull(S.enc,e);pull(S.ed,e);S.stage.push(e);shuffle(S.enc)}
 }
 if(fork)yield* mendorAfterStage();
 if(S.q===124){S.setting=true;let n=order().length*2;tell('Penyergapan · Buka '+n+' kartu, dua per pemain.',124);while(n--)yield* reveal2();S.setting=false;yield* advance()}
}


function refill(){if(!S.enc.length&&S.phase===2&&S.ed.length)S.enc=shuffle(S.ed.splice(0))}
function* reveal2(o){
 refill();let c=S.enc.shift();if(!c)return;
 let i=c.i,t=c.name,treach=c.type==='Treachery',surge=[92,104,113,136,O.runners,M.shiny,M.guilt].includes(i),keep=false;
 cue('reveal',c);tell('Terungkap · '+t,i);
 if(objective(c)){S.stage.push(c);if(o)yield* reveal2(o);yield* reveal2(c);return}
 if(S.sc===4)teamCave.tunnels(c);
 if(!treach){S.stage.push(c);if(o)o.guard=c;
 if(c.type==='Enemy'&&questers().some(by(5))&&(yield* hurt2(c,1)))return}
 if([110,113,O.eyes,M.shiny].includes(i))for(let p of order())threat2(p,1,t);
 if([73,75,78,79,80,83,84,89,97,101,105,106,107,111,112,136,O.speed,O.scavengers,O.upon,O.eyes,O.arrows,B.ruin,B.lost,B.eyes,M.shiny,M.guilt].includes(i)){
 let el=S.team.find(x=>x.i===7&&!x.t);
 const prior=priorRules();
 if(!oathCannotCancel(i)&&prior&&treach&&el&&(yield* yn(el.ctrl,'Eleanor','Lelahkan Eleanor untuk membatalkan '+t+' dan membuka kartu pengganti?'))){
  el.t=true;S.ed.push(c);yield* reveal2();if(surge)yield* reveal2();return
 }
 const result=yield* engineCore.cancelWindow(oathCannotCancel(i)?[]:order(),
  p=>response2(64,'Batalkan efek Saat dibuka dari '+t+'?',[p]),
  function*(p){return !prior&&treach&&el?.ctrl===p&&(yield* yn(p,'Eleanor','Lelahkan Eleanor untuk membatalkan '+t+' dan membuka kartu pengganti?'))});
 if(result==='replace'){
  el.t=true;S.ed.push(c);tell('Eleanor membatalkan '+t+' dan membuka pengganti.',7);
  if(surge){tell(t+' · Surge berlaku sebelum kartu pengganti.',i);yield* reveal2()}
  yield* reveal2(o);return
 }
 if(result!=='cancel'){
 const first=S.first,ps=order();
 switch(i){
 case M.shiny:case M.guilt:keep=yield* teamPaths.treachery(c);break;
 case B.ruin:case B.lost:case B.eyes:keep=yield* teamCave.treachery(c);break;
 case O.speed:case O.scavengers:case O.upon:case O.eyes:case O.arrows:surge=yield* teamOath.whenRevealed(c);break;
 case 73:for(let p of ps)yield* exhaust2(p,1,t);break;
 case 75:questers().forEach(h=>modify(h,'w',-1,i));tell('Ungoliant’s Spawn menurunkan tekad setiap peserta misi sebesar 1.',75);break;
 case 78:for(let p of ps){let s=seat(p);for(let x of s.hand.filter(x=>x.type==='Event'))toss(pull(s.hand,x))}break;
 case 79:{let p=yield* player(first,c,ps.filter(p=>seat(p).threat===Math.max(...ps.map(q=>seat(q).threat))));yield* attach2(yield* previewChoice(pick(p,t,'Pasang pada pahlawanmu. Ancamanmu tertinggi.',ownH(p)),{panel:'equip',card:printedGear(79)}),c);keep=true;break}
 case 80:yield* hurt2(yield* pick(first,t,'Pilih peserta misi yang menerima 2 luka.',questers()),2);break;
 case 83:if(!S.stage.length)surge=true;else for(let e of S.stage.filter(e=>!objective(e)))modify(e,'r',1,i);break;
 case 84:yield* splash2(tired(),1,t);break;
 case 89:for(let p of ps){let h=yield* pick(p,t,'Keluarkan satu peserta dari misi.',questers());if(h)h.q=false}break;
 case 97:S.progress=Math.max(0,S.progress-4);break;
 case 101:for(let p of ps)yield* reveal2();break;
 case 105:yield* splash2(S.team.filter(h=>seat(h.ctrl).threat>=35),1,t);break;
 case 106:for(let p of ps)threat2(p,mine(p).filter(h=>!h.q).length,t);break;
 case 107:{if(fogEffect())for(let p of ps){let s=seat(p);if(s.threat>=35&&s.hand.length)toss(pull(s.hand,yield* pick(p,t,'Buang satu kartu.',s.hand)))}break}
 case 111:S.bonus+=ps.length;break;
 case 112:seat(first).iron.push(attachmentForm(c));keep=true;break;
 case 136:for(let p of ps.filter(live)){let a=ownH(p),hits=mine(p).filter(h=>h.d),can=hits.length&&hits.every(h=>!h.t);
 let h=yield* ask(p,t,'Pilih dampak racun.',[...(can?[skip('Lelahkan semua yang terluka')]:[]),...options(a.filter(x=>x.d===Math.max(...a.map(v=>v.d))),()=>'+2 luka')]);
 if(h)yield* hurt2(h,2);else hits.forEach(h=>h.t=true)}break
 }
 }else tell('Efek Saat dibuka dari '+t+' dibatalkan.',64)
 }
 if(treach&&!keep)S.ed.push(c);
 if(surge){tell(t+' · Surge membuka kartu tambahan.',i);yield* reveal2()}refill()
}
function* enter2(p,c,mode='play'){
 c.ctrl=p;c.temp=mode==='sneak';S.team.push(c);tell(c.name+' bergabung dengan '+label(p)+'.',c.i);
 let k,t=c.name;
 switch(c.i){
 case 14:k=yield* pick(p,t,'Hadapi satu musuh.',enemies().filter(e=>e.ctrl!==p),true);if(k)yield* engage2(k,p);break;
 case 15:k=yield* pick(p,t,'Tambahkan 1 kemajuan.',locations().filter(l=>!stageProtected(l)),true);if(k)yield* progress2(1,k);break;
 case 17:if(enemies().some(e=>trait(e,'Orc'))&&(yield* yn(p,t,'Lukai setiap Orc?')))yield* splash2(enemies().filter(e=>trait(e,'Orc')),1,C[17].name);break;
 case 28:if(mode==='play'){k=yield* pick(p,t,'Kembalikan perlengkapan teratas ke tangan pemiliknya.',order().map(q=>seat(q).bin.findLast(x=>x.type==='Attachment')).filter(Boolean),true);if(k){let s=seat(k.owner);s.hand.push(pull(s.bin,k))}}break;
 case 30:k=yield* pick(p,t,'Buang satu Condition.',gear().filter(x=>!permanent(x)&&(x.i===79||x.i===B.eyes||trait(x,'Condition'))).concat(...order().map(j=>seat(j).iron)),true);if(k)yield* detach2(k);break;
 case 72:k=yield* ask(p,t,'Pilih satu manfaat.',[choose('Tarik 3 kartu','draw'),choose('Turunkan ancaman 5','reduce'),...options(gandalfTargets(),()=>'+4 luka'),skip()]);
 if(k==='draw')draw2(p,3);else if(k==='reduce')threat2(p,-5,t);else if(k)yield* hurt2(k,4);break
 }
}
const fighters=(p,e)=>mine(p).filter(h=>!blocked(h)&&(cavePillar(e)?p===S.first:S.stage.includes(e)?h.i===8:e.ctrl===p||ranged(h))),
 legalTargets=p=>enemies().filter(e=>fighters(p,e).length),allBins=()=>order().flatMap(j=>seat(j).bin);
function targets2(p,c){
 switch(c.i){
 case 32:return S.fight.filter(x=>allows(x,'attach','player'));
 case 35:case 46:return S.team;
 case 70:return locations();
 case 21:return allies().filter(x=>x.t);
 case 22:return ownH(p).filter(h=>!h.t&&heroes().some(k=>k.t));
 case 24:return seat(p).hand.filter(x=>x.type==='Ally'&&unique(x));
 case 36:return S.team.filter(x=>x.d);
 case 38:case 39:return S.stage.filter(x=>x.type===(c.i===38?'Enemy':'Location')&&!x.b.zero);
 case 47:return free(p).filter(ranged);
 case 48:return S.fight.filter(e=>!e.done&&!attackBlock(e));
 case 49:return legalTargets(p);
 case 65:return allBins().filter(k=>k.type==='Ally'&&k.sphere!=='Neutral'&&unique(k)&&k.cost<=funds(p,c));
 case 66:return S.fight;
 case 67:return seat(p).bin.filter(x=>x.sphere==='Spirit');
 case 68:return order().flatMap(q=>seat(q).dead);
 default:return c.type==='Attachment'?heroes():null
 }
}
function reason2(p,c,planning){
 let i=c.i;
 if([25,51,61,62,64].includes(i))return 'Ditawarkan saat pemicunya terjadi.';
 if(c.type!=='Event'&&!planning)return 'Hanya saat giliran persiapanmu.';
 if(!unique(c))return 'Kartu unik ini sudah ada di meja.';
 if(c.type==='Ally'&&[125,126].includes(S.q)&&S.allyPlayed)return 'Kelompok sudah memainkan satu sekutu ronde ini.';
 const wait=phaseRestriction(i);if(wait)return wait;
 if(!stock(p,c).length)return 'Tidak ada ikon bekal '+c.sphere+'.';
 if(!canPay(p,c))return 'Bekal sesuai bidang belum cukup.';
 if(i===50&&stock(p,c).filter(h=>h.r).length!==3)return 'Perlu bekal dari tiga pahlawan.';
 if(i===132&&(S.support||!S.team.some(by(131)))||i===26&&!tired().length||[47,50].includes(i)&&!S.fight.length||i===41&&!heroes().some(k=>k.d)||needsDeck(i)&&!order().some(q=>seat(q).deck.length)||i===63&&!allBins().length||i===37&&S.loc?.i===86||targets2(p,c)?.length===0)return 'Belum ada sasaran yang sesuai.';
 return ''
}
function* use2(p,c){
 let s=seat(p),i=c.i,t=c.name,n=c.cost,a=targets2(p,c),k,j,h;
 if(a){k=yield* previewChoice(pick(p,t,i===22?'Pilih pahlawanmu untuk dilelahkan.':i===49?'Pilih musuh sasaran.':'Pilih sasaran yang berpendar.',a,true),c.type==='Attachment'?{panel:'equip',card:c,paid:true}:i===65?{panel:'variable',card:c}:null);
 if(!k)return false;if(i===65)n=k.cost}
 if([37,40,41,47,50,52,63].includes(i)){
 j=yield* player(p,c,order().filter(q=>needsDeck(i)?seat(q).deck.length:i===41?ownH(q).some(x=>x.d):[47,50].includes(i)?foes(q).length:i===63?seat(q).bin.length:true))
 }
 if(i===40)n=yield* previewChoice(ask(p,t,'Berapa kartu yang ingin dilihat?',Array.from({length:Math.min(funds(p,c),seat(j).deck.length)},(_,r)=>choose((r+1)+' bekal',r+1))),{panel:'variable',card:c});
 if(i===49){h=yield* previewChoice(pick(p,t,'Pilih penyerang.',fighters(p,k),true),{kind:'quick',enemy:k});if(!h)return false}
 yield* pay2(p,c,n);pull(s.hand,c);cue('play',c);tell(label(p)+' memainkan '+t+' · '+n+' bekal.',i);
 if(c.type==='Ally'){S.allyPlayed=true;yield* enter2(p,c);return}
 if(c.type==='Attachment'){yield* attach2(k,c);return}
 switch(i){
 case M.waste:case M.ranger:return yield* teamPaths.event(p,c);
 case 21:k.t=false;break;
 case 22:k.t=true;(yield* pick(p,t,'Siapkan pahlawan lain.',heroes().filter(x=>x.t&&x!==k))).t=false;break;
 case 23:tell('For Gondor! · Seluruh tim +1 serangan. Gondor juga +1 pertahanan.',23);for(let x of S.team){modify(x,'x',1,i);if(trait(x,'Gondor'))modify(x,'f',1,i)}break;
 case 24:yield* enter2(p,pull(s.hand,k),'sneak');break;
 case 26:S.team.forEach(x=>x.t=false);break;
 case 36:heal2(k,k.d);break;
 case 37:draw2(j,3);break;
 case 38:case 39:k.b.zero=true;break;
 case 40:{let r=seat(j),top=r.deck.splice(0,n),x=yield* pick(p,t,'Masukkan satu kartu ke tangan '+label(j)+'.',top);r.hand.push(pull(top,x));let seq=[];
 while(top.length>1)seq.push(pull(top,yield* pick(p,t,'Pilih urutan dari paling atas.',top)));r.deck.unshift(...seq,...top);break}
 case 41:ownH(j).forEach(x=>heal2(x,x.d));break;
 case 46:tell(k.name+' mendapat +1 serangan dan +1 pertahanan hingga akhir fase.',46);modify(k,'x',1,i);modify(k,'f',1,i);break;
 case 47:k.t=true;yield* splash2(foes(j),1,C[47].name);break;
 case 48:stopAttack(k,k.ctrl,48);break;
 case 49:yield* attack2(k,[h]);break;
 case 50:for(let x of foes(j))stopAttack(x,j,50);break;
 case 52:seat(j).together=true;break;
 case 60:{let q=yield* ask(p,t,'Pilih penurunan ancaman.',[...order().map(j=>choose(label(j)+' −6',j)),choose('Semua pemain −2',-1)]);if(q===-1)for(let j of order())threat2(j,-2,t);else threat2(q,-6,t);break}
 case 63:{let r=seat(j);r.deck.push(...r.bin.splice(0));shuffle(r.deck);return}
 case 65:yield* enter2(p,pull(seat(k.owner).bin,k),'return');break;
 case 66:
 pull(S.fight,k);k.ctrl=null;S.stage.push(k);
 if(!priorRules())tell(k.name+' kembali ke area ancaman. Serangan yang sudah dimulai tetap diselesaikan.',66);
 break;
 case 67:s.hand.push(pull(s.bin,k));break;
 case 68:S.team.push(pull(seat(k.owner).dead,k));break;
 case 132:S.support=true;S.team.find(by(131)).support=2;break
 }
 toss(c)
}
function abilities2(p){
 let list=[],s=seat(p);
 for(let h of S.team){
 if(h.i===6&&!s.eowyn&&s.hand.length)list.push(h);
 if(h.ctrl!==p)continue;
 if(([9,29].includes(h.i)&&!h.t&&S.enc.length)||h.i===10&&!h.used&&h.r&&S.team.some(x=>x.d)||[11,31].includes(h.i)&&!h.t&&!h.used&&S.loc?.i!==86&&order().some(j=>seat(j).deck.length)||h.i===13&&!h.t||h.i===27&&!h.t&&heroes().some(x=>x.d)||h.i===45&&!h.used||h.i===57&&!h.used&&others(p).length&&s.threat>=3)list.push(h);
 for(let a of h.a)if(!a.t&&(a.i===19||a.i===35&&h.d||a.i===71&&h.t||a.i===33&&s.hand.length&&(a.b.times||0)<3))list.push(a)
 }
 return list.concat(S.paths?teamPaths.actions(p):[],caveTorchActions(p),oathDens(),S.stage.filter(x=>objective(x)&&!x.guard))
}
function* ability2(p,c){
 if(c.i>=M.guilt&&c.i<=M.lead)return yield* teamPaths.use(p,c);
 if(c.i===B.torch)return yield* teamCave.useTorch(p,c);
 if(c.i===O.den)return yield* teamOath.den(c,p);
 let i=c.i,s=seat(p),h=S.team.find(x=>x.a.includes(c))||c,k,j,t=c.name;
 switch(i){
 case 6:case 33:{
 let v=i===6?'w':yield* ask(p,t,'Pilih bonus sampai akhir fase.',[choose('+1 tekad','w'),choose('+1 pertahanan','f')]);
 let a=yield* pick(p,t,'Buang 1 kartu tangan.',s.hand,true);if(!a)return false;toss(pull(s.hand,a));if(i===6){s.eowyn=true;tell(label(p)+' memberi Éowyn +1 tekad hingga akhir fase.',6)}else c.b.times=(c.b.times||0)+1;modify(h,v,1,i);break}
 case 9:case 29:c.t=true;k=S.enc[0];if(yield* ask(p,t,'Kartu teratas · '+k.name+' · '+k.effect_summary,[choose('Biarkan di atas',false),...(i===9?[choose('Pindahkan ke bawah',true)]:[])]))S.enc.push(S.enc.shift());break;
 case 10:k=yield* previewChoice(pick(p,t,'Sembuhkan 1 luka dengan 1 bekal.',S.team.filter(x=>x.d)),{panel:'fixed',card:c,host:c,cost:1});c.r--;c.used=true;heal2(k,1);break;
 case 11:case 31:c.t=true;c.used=i===11;j=yield* player(p,c,order().filter(x=>seat(x).deck.length));draw2(j,i===11?2:1);break;
 case 13:c.t=true;j=yield* player(p,c);mine(j).forEach(x=>modify(x,'w',1,i));tell(label(j)+' · Semua karakter mendapat +1 tekad sampai akhir fase.',13);break;
 case 19:c.t=true;h.r+=2;tell(h.name+' · Bekal '+(h.r-2)+' → '+h.r,19);break;
 case 27:k=yield* pick(p,t,'Sembuhkan hingga 2 luka.',heroes().filter(x=>x.d));c.t=true;heal2(k,k.d>=2?(yield* ask(p,t,'Pilih jumlah luka.',[choose('2 luka',2),choose('1 luka',1)])):1);break;
 case 35:c.t=true;heal2(h,2);break;
 case 45:c.used=true;c.boost=true;modify(c,'x',5,i);break;
 case 57:j=yield* player(p,c,others(p));c.used=true;engineCore.changeControl(c,j);
 tell(label(j)+' mengambil kendali atas '+c.name+'.',i);threat2(p,-3,t);threat2(j,3,t);break;
 case 71:c.t=true;h.t=false;break;
 default:k=yield* previewChoice(pick(p,t,'Naikkan ancaman 2 dan pilih pembawa.',ownH(p),true),{panel:'equip',card:c,claim:true});if(!k)return false;threat2(p,2,t);if(!live(p))return;pull(S.stage,c);yield* attach2(k,c);
 if(S.mendor&&!S.offered){S.offered=true;if(yield* yn(S.first,'Bebaskan Mendor','Objektif pertama diklaim. Bebaskan Mendor dengan 1 luka?')){S.mendor.ctrl=S.first;S.team.push(S.mendor);let m=S.mendor;S.mendor=null;yield* hurt2(m,1)}}
 yield* advance()
 }
 cue('ability',c);tell(label(p)+' menggunakan '+t+'.',i)
}
function* actions(title,desc,pass='Lanjutkan',planning=null,force=false,forecast=null){
 // Appendix I: everyone has a turn. Only the active planner may play non-events.
 const compactPlan=planning!=null&&!S.cfg.detail;
 let passes=0,p=compactPlan?planning:S.first;
 while(passes<order().length){
 if(planning!=null&&!live(planning))return;
 if(!live(p))p=next(p);
 let plan=planning===p,cards=seat(p).hand.filter(c=>!reason2(p,c,plan)),ab=abilities2(p),a=[...cards,...ab];
 let note=typeof desc==='function'?desc():desc;
 if(planning!=null&&!plan)note=label(planning)+' sedang menyusun pasukan. Kamu boleh memakai aksi atau lewat.';
 let x=((force&&(planning==null||plan))||a.length)?yield* previewChoice(ask(p,title,note,[skip(plan||planning==null?pass:'Lewati aksi'),...options(a,c=>cards.includes(c)?'Mainkan · '+c.cost+' bekal':'Gunakan · '+who(c))],{mode:'action',plan}),forecast?.()):null;
 if(x){
 const played=yield* (cards.includes(x)?use2(p,x):ability2(p,x));
 if(played===false&&!priorRules())continue;
 passes=0;
 }else{if(compactPlan)return;passes++}
 if(!compactPlan)p=next(p);
 }
}


function* expirePhase2(){
 if(effects15())expireBonuses('phase');
 for(let h of [...S.team])if(h.temp||h.boost){
 let mix=h.boost;if(h.temp&&mix)mix=timing13()?yield* ask(S.first,'Beorn dan Sneak Attack','Pemain pertama memilih efek akhir fase. Setelah Beorn pergi, efek kedua kehilangan sasarannya.',[choose('Kocok ke dek',true),choose('Kembali ke tangan',false)]):yield* yn(h.ctrl,'Beorn dan Sneak Attack','Kocok Beorn ke dek? Lewati untuk kembali ke tangan.');
 yield* leave2(h,mix?'shuffle':'hand')
 }
 if(!effects15())expireBonuses('phase');
 S.players.forEach(s=>s.together=false);
 S.bonus=0
}
function* phase2(n){
 yield* expirePhase2();if(S.cave)S.cave.lost=false;checkpoint12(n);engineCore.setPhase(S,n);tell('Ronde '+S.round+' · '+phases[n]);
}
function* selectMany(p,t,a,verb,detail,enemy){
 let sel=[];
 for(;;){
 let k=yield* ask(p,t,detail(sel),[skip(verb+(sel.length?' · '+sel.length:'')),...options(a,h=>sel.includes(h)?'Batal pilih':enemy?atk(h,enemy)+' serangan':wp(h)+' tekad')],{mode:'select',sel:[...sel],enemy});
 if(!k)return sel;
 if(!pull(sel,k))sel.push(k)
 }
}
// A response window starts with the first player. Empty seats pass silently.
// A pass is temporary until every active player passes in succession.
function* priority13(title,queue){
 yield* engineCore.responses(queue,{
  order,next,
  choose:function*(p,choices){
   if(choices.length>1){
    const k=yield* ask(p,title,'Pilih respons berikutnya. Setelah satu respons, giliran beralih ke pemain berikutnya.',[
     ...choices.map((x,i)=>choose(x.label||C[x.id].name,i,null,x.text)),skip('Lewati respons')],{mode:'priority'});
    return k==null?null:choices[k]
   }
   const x=choices[0];
   if(x.target|| (yield* previewChoice(yn(p,C[x.id].name,x.text),x.preview)))return x
  },
  run:function*(chosen,p){
   const used=yield* chosen.run();
   if(used===false)return false;
   tell(label(p)+' · Respons '+C[chosen.id].name+' · '+chosen.text,chosen.id)
  }
 })
}
function* questResponses13(groups){
 const queue=[];
 for(const h of groups){
  const p=h.ctrl,id=h.i;
  if(id===1)queue.push({id,p,target:true,text:'Beri 1 bekal kepada pahlawan peserta misi.',run:function*(){
   const k=yield* previewChoice(pick(p,h.name,'Berikan 1 bekal kepada satu pahlawan peserta.',questers().filter(x=>x.type==='Hero'),true),{panel:'gift',card:h});
   if(!k)return false;
   k.r++;tell(k.name+' menerima 1 bekal dari Théodred.',1)
  }});
  if(id===0)queue.push({id,p,text:'Bayar 1 bekal agar Aragorn siap kembali?',when:()=>h.t&&h.r>0&&S.team.includes(h),
   preview:{panel:'fixed',card:h,host:h,cost:1},run:function*(){h.t=false;h.r--;tell('Aragorn siap dan tetap ikut misi.',0)}});
  if(id===58)queue.push({id,p,text:'Tambah 1 kemajuan di lokasi aktif?',when:()=>!!S.loc,run:function*(){yield* progress2(1,S.loc)}});
  if(id===59)queue.push({id,p,text:'Tambah 1 kemajuan pada setiap lokasi di area?',when:()=>S.stage.some(l=>l.type==='Location'),
   run:function*(){for(const l of S.stage.filter(x=>x.type==='Location'))yield* progress2(1,l)}})
 }
 yield* priority13('Respons peserta misi',queue)
}
function* attackResponses13(e,attackers){
 const queue=[];
 for(const h of attackers.filter(h=>S.team.includes(h))){
  const p=h.ctrl;
  if(h.i===4)queue.push({id:4,p,text:'Tambah 2 kemajuan setelah mengalahkan '+e.name+'?',run:function*(){yield* progress2(2)}});
  for(const a of h.a.filter(by(53)))queue.push({id:53,p,label:a.name+' · '+h.name,text:'Tambah 1 kemajuan setelah mengalahkan '+e.name+'?',run:function*(){yield* progress2(1)}})
 }
 yield* priority13('Kemajuan setelah serangan',queue)
}
function* guardResponses13(e,defs,valid){
 if(effects15()&&!allows(e,'damage','player'))return;
 const queue=defs.filter(by(43)).map(h=>({id:43,p:h.ctrl,text:'Berikan 1 luka pada '+e.name+'?',when:valid,run:function*(){yield* hurt2(e,1)}}));
 for(const p of order())for(const c of seat(p).hand.filter(by(51)))queue.push({
  id:51,p,text:'Bayar 2 bekal untuk memberi 2 luka pada '+e.name+'?',preview:{panel:'response',card:c},
  when:()=>valid()&&seat(p).hand.includes(c)&&canPay(p,c),run:function*(){
   yield* pay2(p,c);toss(pull(seat(p).hand,c));yield* hurt2(e,2)
  }
 });
 yield* priority13('Respons pembela',queue)
}

function* quest2(){
 if(S.q===127)for(let p of order())orc2(p);refill();
 if(S.cfg.detail||S.sc===4||oathDens().length)yield* actions('Awal misi','Gunakan aksi sebelum memilih peserta.');
 for(let p of order()){
 if(!live(p))continue;
 let groups=[],a=free(p),sel=a.length?yield* previewChoice(selectMany(p,'Pilih peserta misi',a,'Kirim ke misi',x=>'Tekad tim '+(will()+sum(x,wp))+' · Ancaman area '+danger()+'. Sisakan pembela.'),{panel:'quest'}):[];groups.push(...sel);
 for(let h of sel){h.t=true;h.q=true}
 tell(label(p)+' mengirim '+(sel.map(x=>x.name).join(', ')||'0 karakter')+'.')
 if(timing13()){yield* questResponses13(groups);continue}
 for(let h of groups.filter(by(1))){let k=yield* previewChoice(pick(h.ctrl,h.name,'Berikan 1 bekal kepada satu pahlawan peserta.',questers().filter(x=>x.type==='Hero'),true),{panel:'gift',card:h});if(k){k.r++;tell(k.name+' menerima 1 bekal dari Théodred.',1)}}
 for(let h of groups){
 if(h.i===0&&h.t&&h.r&&(yield* previewChoice(yn(h.ctrl,h.name,'Bayar 1 bekal agar Aragorn siap kembali?'),{panel:'fixed',card:h,host:h,cost:1}))){h.t=false;h.r--;tell('Aragorn siap dan tetap ikut misi.',0)}
 if(h.i===58&&S.loc&&(yield* yn(h.ctrl,h.name,'Tambah 1 kemajuan di lokasi aktif?')))yield* progress2(1,S.loc);
 if(h.i===59&&S.stage.some(l=>l.type==='Location')&&(yield* yn(h.ctrl,h.name,'Tambah 1 kemajuan pada setiap lokasi di area?')))for(let l of S.stage.filter(x=>x.type==='Location'))yield* progress2(1,l)
 }
 }
 if(S.cfg.detail)yield* actions('Sebelum membuka pertemuan','Kalian dapat memakai aksi misi.');
 let n=questReveals(order().length);
 tell('Buka '+n+' kartu pertemuan untuk '+order().length+' pemain.',S.q);while(n--)yield* reveal2();
 yield* actions('Hasil misi',()=>will()+' tekad bersama − '+danger()+' ancaman = '+(will()-danger())+'. Gunakan aksi atau lewatkan.','Setujui hasil',null,true,()=>({panel:'result'}));
 let d=will()-danger();roundEvent12('resolve',{i:will()},danger());tell('Misi · '+will()+' tekad − '+danger()+' ancaman = '+d+'.');
 if(d>0)yield* progress2(d);
 if(d<0){
 for(let p of order())threat2(p,-d,'Misi gagal');
 for(let e of S.stage.filter(by(108))){let c=yield* pick(S.first,e.name,'Kocok satu objektif yang belum diklaim.',S.stage.filter(objective));if(c){pull(S.stage,c);c.guard=null;S.enc.push(c);shuffle(S.enc)}}
 }

}
function* travel2(){
 if(!S.loc){
 let p=S.first,s=seat(p),ls=locations().filter(l=>(S.sc!==4||teamCave.canTravel(l))&&(S.sc!==3||teamOath.canTravel(l))&&(l.i!==76||order().every(j=>ownH(j).some(h=>!h.t)))&&(l.i!==85||s.hand.length>=2)&&(l.i!==77||S.enc.length));
 let must=ls.filter(by(99)),l=yield* pick(p,'Pilih lokasi',must.length?'The East Bight wajib dikunjungi.':'Pemain pertama memilih tujuan bersama.',must.length?must:ls,!must.length,c=>risk(c)+' ancaman · '+(c.quest_points-c.p)+' kemajuan tersisa');
 if(l){
 if(S.sc===4&&!(yield* teamCave.travelCost(l)))return;
 if(S.sc===3)yield* teamOath.travelCost(l);
 if(l.i===76)for(let j of order())(yield* pick(j,l.name,'Lelahkan satu pahlawanmu.',ownH(j).filter(h=>!h.t))).t=true;
 if(l.i===85)for(let k=0;k<2;k++)toss(s.hand.splice(Math.floor(rand()*s.hand.length),1)[0]);
 if(l.i===77)yield* reveal2();
 S.loc=pull(S.stage,l);cue('travel',l);tell('Lokasi aktif · '+l.name,l.i);
 if(S.sc===3)yield* teamOath.traveled(l);
 if(l.i===114)for(let j of order())orc2(j);
 if(l.i===98)yield* progress2(1,l);
 if(l.i===90){let h=yield* pick(p,l.name,'Siapkan 1 karaktermu.',mine(p,tired()),true);if(h)h.t=false}
 if(l.i===91&&(yield* yn(p,l.name,'Tarik dua kartu untuk pemain pertama?')))draw2(p,2);
 for(let j of order()){
 let a=()=>free(j).filter(h=>match(h,'Spirit'));
 while(S.loc&&a().length&&(yield* response2(61,'Tambahkan 2 kemajuan dengan melelahkan karakter Spirit.',[j]))){(yield* pick(j,C[61].name,'Lelahkan karakter Spirit.',a())).t=true;yield* progress2(2,l)}
 }
 }
 }
 if(S.cfg.detail)yield* actions('Sesudah perjalanan','Gunakan aksi sebelum pertemuan.')
}
function* encounter2(){
 const waiting=()=>S.stage.filter(e=>e.type==='Enemy');
 for(let p of order()){
 let a=waiting(),e=yield* pick(p,'Hadapi musuh','Boleh menarik satu musuh tanpa melihat ancaman.',a.filter(x=>x.i!==94||a.length===1),true,x=>'Ambang '+effectiveCost(x)+' · '+atk(x)+' serang');
 if(e)yield* engage2(e,p)
 }
 if(S.cfg.detail)yield* actions('Periksa ambang','Gunakan aksi sebelum musuh mendekat.');
 if(S.q!==123){
 let again=true;while(again){again=false;
 for(let p of order()){
 if(!live(p))continue;
 let a=waiting().filter(e=>effectiveCost(e)<=seat(p).threat).sort((x,y)=>effectiveCost(y)-effectiveCost(x));
 if(!a.length)continue;
 let ties=a.filter(e=>effectiveCost(e)===effectiveCost(a[0]));
 let e=ties.length>1?yield* pick(S.first,'Ambang sama','Pemain pertama memilih musuh yang menghadapi '+label(p)+'.',ties):a[0];
 yield* engage2(e,p);again=true
 }}
 }
 if(S.cfg.detail)yield* actions('Sesudah pertemuan','Gunakan aksi sebelum pembagian bayangan.')
}
function* attack2(e,list){

 for(let h of list)h.t=true;
 if(timing13()){
  let killed=false;
  const queue=list.flatMap(h=>h.a.filter(a=>a.i===133&&!a.t).map(a=>({
   id:133,p:h.ctrl,label:'Valor · '+h.name,text:'Sembuhkan 1 luka pada '+h.name+' dan berikan 1 luka kepada '+e.name+'?',
   when:()=>!killed&&!a.t&&S.team.includes(h),run:function*(){
    a.t=true;heal2(h,1);killed=yield* hurt2(e,1)
   }
  })));
  yield* priority13('Penyerang dipilih',queue);
  if(killed)return
 }else for(let h of list)for(let a of h.a.filter(x=>x.i===133&&!x.t)){
 if(yield* yn(h.ctrl,'Valor','Sembuhkan 1 luka pada '+h.name+' dan berikan 1 luka kepada '+e.name+'?')){
 a.t=true;heal2(h,1);if(yield* hurt2(e,1))return
 }}
 if(S.cfg.detail)yield* actions('Penyerang dipilih','Kalian dapat memperkuat serangan.');
 if(!enemies().includes(e)&&!(cavePillar(e)&&S.stage.includes(e)))return;
 let attackers=list.filter(h=>S.team.includes(h)),power=strikePower(attackers,e);
 if(S.cfg.detail)yield* actions('Kekuatan serangan',power+' serangan telah dihitung. Gunakan aksi sebelum luka.');
 if(!enemies().includes(e)&&!(cavePillar(e)&&S.stage.includes(e)))return;
 let n=attackHits(e,power);
 tell(attackers.map(c=>c.name).join(' + ')+' → '+e.name+' · '+power+' serangan − '+def(e)+' pertahanan = '+n+' luka.',e.i);
 clash(attackers,e,power,def(e));
 if(cavePillar(e)){e.d+=n;tell('Cracked Pillar · '+e.d+' / 4 luka.',e.i);return}
 if(yield* hurt2(e,n,false,attackers.map(h=>h.name).join(' + '))){
 if(timing13())yield* attackResponses13(e,attackers);
 else for(let h of attackers.filter(h=>S.team.includes(h))){
 if(h.i===4&&(yield* yn(h.ctrl,h.name,'Tambah 2 kemajuan setelah mengalahkan musuh?')))yield* progress2(2);
 for(let a of h.a.filter(by(53)))if(yield* yn(h.ctrl,a.name,'Tambah 1 kemajuan setelah mengalahkan musuh?'))yield* progress2(1)
 }
 }
 if(S.cfg.detail)yield* actions('Sesudah serangan','Gunakan aksi setelah menghitung luka.');
}
// Shared by the public help panel and the two assistance windows.
// Preserve table order even when the first-player token has moved.
function supporters(role,actor,enemy){
 if(role==='ranged'&&!S.fight.includes(enemy)&&!(cavePillar(enemy)&&actor===S.first))return [];
 return others(actor).map(p=>({p,cards:free(p).filter(h=>!blocked(h)&&
  (role==='sentinel'?[0,43].includes(h.i):ranged(h)))})).filter(row=>row.cards.length)
}
function* attackTurn(p){
 while(live(p)){
 let a=legalTargets(p).concat(free(p).some(h=>!blocked(h))?pillarTargets(p):[]).filter(e=>!(e.hitBy||[]).includes(p));
 let e=yield* pick(p,'Pilih musuh','Satu serangan biasa per pemain per musuh. Ranged dapat menyerang musuh rekan.',a,true,x=>cavePillar(x)?caveProjection(x):(who(x)||'Area ancaman')+' · '+def(x)+' pertahanan · '+life(x)+' nyawa');if(!e)return;
 let list=yield* previewChoice(selectMany(p,'Pilih penyerang',fighters(p,e),'Konfirmasi',s=>e.name+' · '+sum(s,h=>atk(h,e))+' serangan melawan '+def(e)+' pertahanan. Tanpa pilihan untuk kembali.',e),{kind:'attack',enemy:e,seat:p});
 if(!list.length)continue;
 for(const {p:j,cards:b} of supporters('ranged',p,e)){
 list.push(...yield* previewChoice(selectMany(j,'Bantu dengan Ranged',b,'Konfirmasi bantuan',s=>label(p)+' menyerang '+e.name+' · '+sum([...list,...s],h=>atk(h,e))+' serangan bersama. Kosongkan untuk lewat.',e),{kind:'ranged',enemy:e,seat:p,members:[...list]}))
 }
 (e.hitBy??=[]).push(p);yield* attack2(e,list)
 }
}
function* shadow2(p,e,defs,s,ctx){
 let i=s.i,t=s.name,u=!defs.some(h=>S.team.includes(h)),a,k;
 cue('shadow',s);tell('Bayangan '+e.name+' · '+t+' · '+(s.shadow_summary||'Tanpa efek.'),i);
 if(!s.shadow_summary)return;
 if(!oathCannotCancel(i,true)&&(yield* response2(62,'Batalkan bayangan '+t+'?'))){if(batchRules())tell('Hasty Stroke membatalkan bayangan '+t+'.',62);return}
 switch(i){
 case O.spiders:case O.great:case O.speed:case O.troop:case O.runners:case O.upon:case O.eyes:case O.arrows:
  yield* teamOath.shadow(s,p,u,ctx);break;
 case M.stalk:teamPaths.shadow(e,s);break;
 case B.warg:case B.tunnels:case B.passage:case B.mine:case B.lost:yield* teamCave.shadow(p,s,e,defs,ctx);break;
 case 73:yield* exhaust2(p,u?2:1,t);break;
 case 74:yield* splash2(mine(p),u?2:1,t);break;
 case 75:threat2(p,u?8:4,t);break;
 case 80:ctx.extra+=u?3:1;break;
 case 83:case 87:case 110:
 a=(i===83&&!u?defs.flatMap(h=>h.a):mine(p,gear()).filter(x=>x.i!==79)).filter(x=>!permanent(x));
 if(u&&i!==87){for(let x of a)yield* detach2(x)}
 else if(a.length)yield* detach2(yield* pick(p,t,'Pilih perlengkapan yang dibuang.',a));break;
 case 88:ctx.extra++;if(u)threat2(p,3,t);break;
 case 92:{
  pull(e.sh,s);
  if(!batchRules()){ctx.wolves.push(s);break}
  const previous=S.wolf;
  tell('Wolf Rider menyela serangan '+e.name+'.',92);
  try{
   S.wolf=s;s.ctrl=p;yield* deal2(s,p);
   yield* defend(p,s,true,ctx.riders??=[]);
   if(S.wolf===s){s.ctrl=null;ctx.riders.push(s)}
  }finally{S.wolf=previous}
  if(live(p))tell('Lanjutkan serangan '+e.name+'.',e.i);
  break
 }
 case 96:ctx.extra+=u?2:1;break;
 case 97:ctx.ignore=true;break;
 case 100:S.progress=Math.max(0,S.progress-(u?3:1));break;
 case 101:for(let j of order())yield* deal2(e,p);break;
 case 104:ctx.extra+=seat(p).threat>=35?2:1;break;
 case 106:{
 const {choices,raise}=pursuedTargets(mine(p,allies()));
 k=yield* pick(p,t,'Kembalikan satu sekutu lelah ke tangan pemiliknya.',choices);
 if(k)yield* leave2(k,'hand');else if(raise)threat2(p,3,t);else tell(t+' · Mendor lelah, tetapi tidak bisa kembali ke tangan pemain.',106);
 break}
 case 111:threat2(p,foes(p).length,t);break;
 case 112:pull(e.sh,s);seat(S.first).iron.push(attachmentForm(s));break;
 case 135:pull(e.sh,s);yield* engage2(s,p);break;
 case 136:mine(p).filter(h=>h.d).forEach(h=>h.t=true);break
 }
 if(e.i===109&&live(p)&&(!batchRules()||foes(p).includes(e)))yield* leave2(yield* pick(p,e.name,'Buang 1 karakter yang kamu kendalikan.',mine(p)),'discard')
}
function* deal2(e,p){
 let s=deal(e);if(!s)return;
 for(let a of mine(p,gear()).filter(a=>a.i===34&&!a.t)){
 if(yield* yn(p,a.name,'Lelahkan untuk melihat bayangan '+e.name+'?')){
 a.t=true;yield* ask(p,s.name,s.shadow_summary||'Tidak ada efek bayangan.',[skip('Selesai')]);break
 }}
}
function* defend(p,e,wolf=false,riders=[],extraAttack=false){
 if(!wolf&&(!(extraAttack?enemies():foes(p)).includes(e)||attackBlock(e,p)))return;
 if(S.sc===4&&(yield* teamCave.cancelWarg(e,p)))return;
 const ctx={extra:0,wolves:[],riders};
 yield* resolveAttack(p,e,wolf,ctx);
 if(batchRules()){
  yield* afterShadows14(e,ctx,firstChoice,tell,function*(){
   if(!live(p)||!enemies().includes(e)||attackBlock(e,p))return;
   yield* discardShadows14([e],S.first,ask);
   yield* deal2(e,p);yield* defend(p,e,false,riders,true)
  });
  return
 }
 if(ctx.oathReturn&&foes(p).includes(e)){oathReturn(e);tell(e.name+' kembali ke area ancaman.',O.speed)}
 if(ctx.oathRepeat&&live(p)&&foes(p).includes(e)&&!attackBlock(e,p)){
  tell('Goblin Runners · '+e.name+' menyerang lagi.',O.runners);
  clearShadows(e);
  yield* deal2(e,p);yield* defend(p,e,false,riders)
 }
 for(const w of ctx.wolves){
  if(live(p)){
   S.wolf=w;w.ctrl=p;yield* deal2(w,p);
   yield* defend(p,w,true,riders);
   if(!priorRules()&&S.wolf!==w)continue; // Defeated and discarded by hurt2.
   clearShadows(w);S.wolf=null
  }
  w.ctrl=null;if(priorRules())S.enc.unshift(w);else riders.push(w)
 }
}
function* resolveAttack(p,e,wolf,ctx){
 // A Light in the Dark changes engagement, not an attack already in progress.
 let defs=[];
 function valid(){
  if(!live(p))return false;
  if(wolf)return S.wolf===e;
  if(priorRules())return foes(p).includes(e)&&e.b.feint!==p;
  return enemies().includes(e)
 }
 if(!valid())return;
 if(e.i===82)yield* deal2(e,p);
 if(e.i===95)threat2(p,1,e.name);
 if(S.cfg.detail&&valid())yield* actions('Musuh menyerang',e.name+' menyerang '+label(p)+'. Gunakan aksi sebelum memilih pembela.');
 if(!valid())return;
 let a=mine(p).filter(h=>!blocked(h));
 if(a.length&&seat(p).together&&!wolf)defs=yield* previewChoice(selectMany(p,'Bertahan bersama',a,'Konfirmasi',ls=>e.name+' · '+atk(e)+' serangan melawan '+sum(ls,def)+' pertahanan.'),{kind:'group',enemy:e,seat:p});
 else if(a.length){
 let h=yield* previewChoice(pick(p,'Bertahan',e.name+' · '+atk(e)+' serangan. Lewati untuk meminta Sentinel jika tersedia.',a,true,h=>def(h)+' pertahanan · '+life(h)+' nyawa'),{kind:'defend',enemy:e,seat:p});if(h)defs.push(h)
 }
 if(!defs.length)for(const {p:j,cards:guardsReady} of supporters('sentinel',p,e)){
 let h=yield* previewChoice(pick(j,'Bantu dengan Sentinel',e.name+' menyerang '+label(p)+'. Pilih pembela atau teruskan.',guardsReady,true,x=>def(x)+' pertahanan · '+life(x)+' nyawa'),{kind:'sentinel',enemy:e,seat:p});if(h){defs.push(h);break}
 }
 for(let h of defs)h.t=true;
 if(defs.length)cue('guard',defs[0]);
 if(timing13()&&defs.length){
  for(const h of defs)tell(h.name+' membela '+label(p)+' dari '+e.name+'.');
  yield* guardResponses13(e,defs,valid);
  if(!valid())return
 }else for(let h of defs){
 tell(h.name+' membela '+label(p)+' dari '+e.name+'.');
 if(h.i===43&&(yield* yn(h.ctrl,h.name,'Berikan 1 luka pada penyerang?'))&&(yield* hurt2(e,1)))return;
 while(valid()&&(yield* response2(51,'Berikan 2 luka pada '+e.name+'?')))if(yield* hurt2(e,2))return
 }
 if(S.cfg.detail)yield* actions('Sebelum bayangan','Gunakan aksi untuk membantu pembela.');
 const seen=new Set(),wasBlank=priorRules()&&e.sh.some(s=>!s.shadow_summary);
 if(batchRules())yield* shadowSeries14(e,valid,firstChoice,s=>shadow2(p,e,defs,s,ctx));
 else while(valid()&&e.sh.some(x=>!seen.has(x))){let s=e.sh.find(x=>!seen.has(x));seen.add(s);yield* shadow2(p,e,defs,s,ctx)}
 if(!valid())return;
 let guards=()=>defs.filter(h=>S.team.includes(h)),power=()=>atk(e)+ctx.extra,armor=()=>ctx.ignore?0:sum(guards(),def),hits=()=>netHits(power(),armor());
 if(S.cfg.detail)yield* actions('Serangan musuh',()=>e.name+' · '+power()+' − '+armor()+' = '+hits()+' luka.','Lanjutkan',null,false,()=>({kind:'revealed',enemy:e,power:power(),armor:armor(),members:guards()}));
 if(!valid())return;
 let n=hits(),g=guards();tell(e.name+' · '+power()+' serangan − '+armor()+' pertahanan = '+n+' luka.',e.i);
 let h=!n?null:g.length===1?g[0]:yield* previewChoice(pick(p,'Penerima luka',e.name+' · '+n+' luka. '+(!g.length?'Tanpa pembela, semua luka harus diterima satu pahlawan.':''),g.length?g:ownH(p)),{kind:'damage',enemy:e,power:power(),armor:armor(),members:g});
 clash([e],h||g[0],power(),armor(),g);

 const remaining=h?life(h):0;
 if(h){let excess=n-life(h);yield* hurt2(h,n,e.i===93,e.name);if(e.i===93&&excess>0)threat2(p,excess,e.name)}
 if(S.sc===4)yield* teamCave.after(e,p,ctx,n,remaining,h&&n>=remaining);
 if(S.cfg.detail)yield* actions('Sesudah luka','Gunakan aksi sebelum serangan musuh berakhir.');
 if(valid()){
 if(e.i===81)e.r++;
 if(e.i===96&&(priorRules()?wasBlank:e.sh.some(s=>!s.shadow_summary))&&S.fight.includes(e)){pull(S.fight,e);e.ctrl=null;S.stage.push(e)}
 if(e.i===100)S.progress=Math.max(0,S.progress-1)
 }
}
function* combat2(){
 const riders=[];
 for(let p of order())for(let e of foes(p).sort((a,b)=>effectiveCost(b)-effectiveCost(a)))yield* deal2(e,p);
 yield* actions('Sebelum serangan','Gunakan aksi pertempuran, misalnya Feint untuk melindungi rekan.');
 for(let p of order())while(live(p)){
 let a=foes(p).filter(e=>!e.done&&!attackBlock(e,p));if(!a.length)break;
 let e=a.length===1?a[0]:yield* pick(p,'Urutan serangan','Pilih penyerang berikutnya.',a);
 e.done=true;yield* defend(p,e,false,riders)
 }
 yield* actions('Serangan balasan','Siapkan penyerang atau kuatkan rekan sebelum menyerang.');
 for(let p of order())if(live(p))yield* attackTurn(p);
 function* sniper(e){for(const p of order())yield* hurt2(yield* pick(p,e.name,'Berikan 1 luka pada karaktermu.',mine(p)),1)}
 if(timing13()){
  if(batchRules())yield* discardShadows14([...enemies(),...riders],S.first,ask);
  else for(const e of enemies())clearShadows(e);
  if(effects15())expireBonuses('phase');
  yield* combatEnd13(firstChoice,tell,sniper,reveal2)
 }
 else for(const e of S.stage.filter(by(94)))yield* sniper(e);
 if(!timing13())for(let e of enemies())clearShadows(e);
 for(const w of riders){clean(w);S.enc.unshift(w);tell('Wolf Rider kembali ke atas dek setelah pertempuran.',92)}
}


function firstChoice(...args){return ask(S.first,...args)}
function* refresh2(){
 for(let h of [...S.team])if(h.t){
 let n=count(h,79)*2;
 if(n&&(h.r<n||!(yield* previewChoice(yn(h.ctrl,'Caught in a Web','Bayar '+n+' bekal '+h.name+' agar siap kembali?','Bayar'),{panel:'fixed',card:printedGear(79),host:h,cost:n}))))continue;
 h.r-=n;h.t=false
 }
 gear().forEach(a=>a.t=false);
 for(const p of order()){
  threat2(p,1,'Pemulihan',timing13());
  if(S.loc?.i===103&&seat(p).threat<50)threat2(p,1,'Gladden Fields',timing13())
 }
 if(timing13())for(const p of order())if(seat(p).threat>=50)eliminate(p)
 changeFirst(next(S.first));tell(label(S.first)+' menjadi pemain pertama.');
 if(S.cfg.detail)yield* actions('Pemulihan','Gunakan aksi sebelum ronde selesai.');
 if(!priorRules())yield* expirePhase2();
 if(effects15())expireBonuses('round');
 for(let h of [...S.team]){
 if(h.i===72)yield* leave2(h,'discard');
 if(timing13())continue;
 if(has(h,116))threat2(h.ctrl,2,'Dungeon Torch');
 if(has(h,117))yield* hurt2(h,1)
 }
 if(timing13())yield* roundEnd13(firstChoice,tell,threat2,hurt2);
 if(S.paths)teamPaths.endRound();
 for(let c of [...active(),...gear()])Object.assign(c,{used:false,done:false,rush:0,support:0,hitBy:[]});
 S.players.forEach(s=>s.eowyn=false);S.allyPlayed=false;S.support=false;
 cue('refresh');
 if(S.cfg.lesson8&&S.round===1)yield* ask(S.first,"Ronde pertama selesai","Semua karakter siap kembali. Ancaman tiap pemain naik 1 dan bendera berpindah ke Pemain 2.",[skip("Lanjut bermain bebas")],{mode:"graduated"});
 checkpoint12(null);S.round++;beginRound12(0)
}
function* opening(config){
 if(S.paths)yield* teamPaths.setup();
 for(let p of order()){
 let s=seat(p);
 if(yield* ask(p,'Tangan awal','Periksa enam kartu. Kamu boleh menukar semuanya sekali.',[skip('Simpan tangan'),choose('Tukar semua kartu',true)],{mode:'hand'})){
 s.deck.push(...s.hand.splice(0));shuffle(s.deck);s.hand=s.deck.splice(0,6);
 yield* ask(p,'Tangan pengganti','Enam kartu ini wajib disimpan.',[skip('Siap bermain')],{mode:'hand'})
 }}
 const {camp,sc}=config;
 if(!sc){for(let i of [87,90])S.stage.push(pull(S.enc,S.enc.find(by(i))));shuffle(S.enc)}
 if(camp&&!camp.mini&&sc<3){
 let m=piece(131,S.first);S.team.push(m);
 for(let [i,id] of camp.items||[]){let h=heroes().find(by(id));if(h)yield* attach2(h,card(i))}
 if(sc===2)yield* attach2(yield* previewChoice(pick(S.first,'Appointed by Fate','Pilih satu pahlawan untuk menerima bekal tambahan.'+fateHint(camp),heroes()),{panel:'equip',card:printedGear(134)}),card(134))
 }
 if(sc===1){
 for(let p of order())if(live(p))yield* reveal2();
 if(!enemies().some(by(93))){let c=S.enc.find(by(93));if(c){S.stage.push(pull(S.enc,c));shuffle(S.enc)}}
 }
 if(sc===2){
 for(let i of [115,116,117]){let o=card(i);S.stage.push(o);yield* reveal2(o)}
 let a=heroes();if(!a.length)win(false,'Tidak ada pahlawan yang tersisa.');S.prison=pull(S.team,a.find(by(camp?.prison))||a[Math.floor(rand()*a.length)]);tell(S.prison.name+' menjadi tawanan.',125);
 if(camp&&S.team.some(by(131)))S.mendor=pull(S.team,S.team.find(by(131)))
 }
 if(S.paths)teamPaths.afterHands();
 if(sc===4)yield* teamCave.setup();
 S.setting=false
}
const teamPaths=data.paths&&pathRules({
 players:order,seat,log:tell,pick,yes:yn,choice:(p,title,desc,a,b)=>ask(p,title,desc,[choose(a,true),choose(b,false)]),make:piece,attach:attach2,detach:detach2,hit:(c,n,t)=>hurt2(c,n,false,t),
 heal:heal2,progress:progress2,draw:draw2,reveal:reveal2,raise:threat2
});
const teamCave=data.caves&&caveRules({
 mendor:()=>mendorResponse(order,m=>yn(m.ctrl,m.name,'Siapkan Mendor agar setiap pemain menarik 1 kartu?'),draw2),
 players:order,seat,log:tell,pick,yes:yn,choose:(p,title,desc,options)=>ask(p,title,desc,options.map(([name,v])=>choose(name,v))),
 attach:attach2,enter:(p,x)=>enter2(p,x,'effect'),leave:h=>leave2(h,'discard'),progress:progress2,reveal:reveal2,
 hit:(h,n,t)=>hurt2(h,n,false,t),raise:threat2,finish:win
});
const teamOath=data.oath&&oathRules({
 players:order,seat,log:tell,pick,yes:yn,engage:engage2,hit:(h,n,t)=>hurt2(h,n,false,t),
 discard:h=>leave2(h,'discard'),remove:remove2,advance,progress:progress2,
 enter:(p,x,bin)=>enter2(p,pull(bin,x),'effect'),draw:draw2,raise:threat2,reveal:reveal2
});
function game2(config,detached=false){
 return runTable(config,{
  init:init2,transition:phase2,opening,order,live,
  resources:function*(){
   for(let p of order())for(let h of ownH(p))h.r+=1+count(h,134);
   for(let p of order())draw2(p,1)
  },
  plan:p=>actions('Persiapan','Mainkan kartu berpendar atau gunakan kemampuan. Bekal tersisa dibawa ke ronde berikutnya.','Selesai persiapan',p,true),
  quest:quest2,travel:travel2,encounter:encounter2,combat:combat2,refresh:refresh2,
  after:{
   0:[function*(){if(S.cfg.detail)yield* actions('Bekal','Setiap pahlawan aktif mendapat bekal. Gunakan aksi sebelum persiapan.')}],
   2:[function*(){
    if(S.cfg.detail)yield* actions('Akhir misi','Semua pemain boleh menggunakan aksi sebelum perjalanan.');
    S.team.forEach(h=>h.q=false)
   }]
  },
  watch:()=>teamCave.watch(),paths:teamPaths
 },detached)
}
function score(){
 return S.players.reduce((n,s)=>n+s.threat+sum(s.dead,h=>h.threat_cost),0)+sum(heroes(),h=>h.d)+10*(S.round-1)-victory()
}
function summary(){
 if(!S.end?.win||!S.cfg.camp)throw Error('Kampanye belum menang.');
 let c=structuredClone(S.cfg.camp),dead=S.players.flatMap(x=>x.dead.map(h=>h.i));
 c.log.push({sc:S.sc,round:S.round,dead,stage:S.q,threat:S.players.map(x=>x.threat),penalty:c.penalty,heroes:S.cfg.seats.map(x=>x.ids),points:score()});
 c.fallen.push(...dead);c.items=c.items.filter(([,i])=>!dead.includes(i));
 if(!S.sc){c.support=true;c.burden=S.q===121?135:136}
 if(S.sc===1){
 c.items=heroes().flatMap(h=>h.a.filter(permanent).map(a=>[a.i,h.i]));
 let a=heroes().filter(h=>h.d===Math.max(...heroes().map(x=>x.d)));
 c.prison=a[Math.floor(engineCore.nextSeed(S.seed)/4294967296*a.length)].i
 }
 if(S.paths){if(darkChapter(c,S.sc))pathResolution(S,c);else c.paths=structuredClone(S.paths);c.log.at(-1).paths=structuredClone(c.paths)}
 if(S.sc===2)c.reward=S.team.some(by(131))||!!S.mendor;
 return c
}
return {game:game2,seat,mine,ownH,foes,supporters,reason:reason2,order,label,summary,score,live,targets:targets2,
 test:{splash2,priority13,questResponses13,attackResponses13,guardResponses13,firstChoice,init2,opening,enter2,leave2,use2,ability2,attack2,attackTurn,defend,shadow2,encounter2,reveal2,travel2,advance,phase2,quest2,combat2,refresh2,threat2,abilities2,engage2,piece,attach2,detach2,draw2,actions,progress2,hurt2}}
})();
