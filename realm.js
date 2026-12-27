// Cosmetic state is deliberately outside the saved turn and the shuffle RNG.
let realmId=null, atTable=false, soundBank, masterOut, effectOut, unlocked=false;
const regionKeys=['mirkwood','anduin','dol_guldur','mirkwood','dol_guldur'];
const loops = new Map(), samples = new Map(), lastSound = new Map();
function setRealm(id,playing=false){
 realmId=id;atTable=playing;
 if(document.body.dataset){
  document.body.dataset.realm=regionKeys[id]||'title';
  document.body.classList.toggle('atTable',playing);
 }
 syncSound()
}
function soundtrack(){
 const region=regionKeys[realmId];
 const active=atTable&&region&&!S?.end;
 return [active?(S.phase===5?'combat':region)+'_bgm':atTable?null:'title_theme',
  active?'amb_'+region:null]
}
function unlockSound(){
 if(!prefs.sound||!prefs.volume||document.hidden||typeof AudioContext==='undefined')return;
 try{
  if(!audioCtx){
   const bank=document.getElementById('soundBank');
   soundBank=JSON.parse(bank.textContent);
   audioCtx=new AudioContext();
   masterOut=audioCtx.createGain();masterOut.connect(audioCtx.destination);
   effectOut=audioCtx.createGain();effectOut.connect(masterOut)
  }
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  unlocked=true;
  syncSound()
 }catch(e){console.warn('Audio belum siap',e.message)}
}
function decodeTrack(name){
 if(!soundBank?.[name])return Promise.reject(Error('Audio tidak ditemukan '+name));
 const binary=atob(soundBank[name]),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 return audioCtx.decodeAudioData(bytes.buffer)
}
function crossfade(channel,name,volume){
 const old=loops.get(channel);
 if(old?.name===name||(!old&&!name))return;
 const t=audioCtx.currentTime;
 if(old){
  loops.delete(channel);
  if(old.source){
   old.gain.gain.cancelScheduledValues(t);
   old.gain.gain.setTargetAtTime(0,t,.13);old.source.stop(t+.72)
  }
 }
 if(!name)return;
 const next={name};loops.set(channel,next);
 decodeTrack(name).then(buffer=>{
  if(loops.get(channel)!==next)return;
  const src=next.source=audioCtx.createBufferSource(),gain=next.gain=audioCtx.createGain();
  src.loop=true;src.buffer=buffer;src.connect(gain);gain.connect(masterOut);
  gain.gain.value=0;gain.gain.linearRampToValueAtTime(volume,audioCtx.currentTime+.85);
  src.onended=()=>{src.disconnect();gain.disconnect()};
  src.start()
 }).catch(error=>{
  if(loops.get(channel)===next)loops.delete(channel);
  console.warn('Trek dilewati',name,error.message)
 })
}
function syncSound(){
 if(!unlocked||!masterOut)return;
 const audible=prefs.sound&&prefs.volume&&!document.hidden;
 masterOut.gain.value=audible?prefs.volume/100:0;
 effectOut.gain.value=prefs.sfx?1:0;
 const [music,ambience]=soundtrack();
 crossfade('music',audible&&prefs.music?music:null,.46);
 crossfade('ambience',audible&&prefs.ambience?ambience:null,.34)
}
function silenceGame(){
 if(!masterOut)return;
 masterOut.gain.value=0;
 crossfade('music',null);crossfade('ambience',null);
 unlocked=false;audioCtx.suspend().catch(()=>{})
}
function playSound(name,volume=.8,delay=0,output=null){
 if(!name||!unlocked||!prefs.sound||!prefs.sfx||!prefs.volume||document.hidden)return;
 const now=audioCtx.currentTime;
 if(now-(lastSound.get(name)??-1)<(name==='card_hover' ? .16 : .06))return;
 lastSound.set(name,now);
 if(!samples.has(name))samples.set(name,decodeTrack(name));
 samples.get(name).then(buffer=>{
  if(!unlocked||document.hidden||!prefs.sfx||!prefs.sound||output&&sceneBus!==output)return;
  const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
  source.buffer=buffer;gain.gain.value=volume;source.connect(gain);gain.connect(output||effectOut);
  source.onended=()=>{source.disconnect();gain.disconnect()};
  source.start(Math.max(audioCtx.currentTime,now+delay))
 }).catch(e=>{samples.delete(name);console.warn('Efek dilewati',name,e.message)})
}
const cues={
 play:'card_play',draw:'card_draw',ability:'event_ability',progress:'event_ability',
 heal:'heal_magic',hurt:'damage_hit',guard:'defend_shield',engage:'enemy_engage',
 reveal:'reveal_encounter',shadow:'shadow_reveal',travel:'travel_location',explore:'explore_location',
 quest:'quest_advance',refresh:'round_refresh',win:'victory_fanfare',loss:'defeat_horn'
};
function scoreScene(e){
 if(!unlocked||!prefs.sfx||!prefs.sound)return;
 const out=sceneBus=audioCtx.createGain();out.connect(effectOut);
 if(e.kind==='strike'||e.kind==='defend'){
  playSound(e.bow?'attack_ranged':'attack_melee',.86,0,out);
  if(e.kind==='defend'&&e.guards?.length)playSound('defend_shield',.79,.32,out);
  if(e.amount)playSound('damage_hit',.74,.51,out);
  if(e.kind==='strike'&&e.card?.hp>0&&e.amount>=e.card.hp)playSound('enemy_defeated',.78,.8,out)
 }else playSound(cues[e.kind],.86,0,out)
}
function audioCounters(){
 return [S?.players?.reduce((v,s)=>v+s.threat,0)??S?.threat??0,
  S?.team?.reduce((v,c)=>v+(c.r||0),0)??0]
}
function actionSound(events,prior,primary){
 const [threat,coins]=audioCounters();
 const event=events.find(e=>e.kind==='play')||events[0];
 if(!primary&&event)playSound(cues[event.kind],.75);
 if(primary&&events.some(e=>e.kind==='shadow')&&primary.kind!=='shadow')playSound(cues.shadow,.4);
 if(events.some(e=>['win','loss'].includes(e.kind)))return;
 if(threat>prior[0])playSound('threat_up',.62,.12);
 else if(coins!==prior[1]&&(!primary||event?.kind==='play'||coins>prior[1]))playSound('coin_resource',.56,.14)
}
document.addEventListener('visibilitychange',syncSound);
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]');
 if(!button)return;
 const act=button.dataset.act;
 if(!unlocked||audioCtx.state==='suspended')unlockSound();
 if(act==='co-open')playSound('handoff_open');
 else if(/^(v8-snapshot|jr-save|jr-export)/.test(act))playSound('ui_save');
 else if(!/^(o\d|co-do-|doLesson|v8-preview|db-save|v8-set-|sound)/.test(act))playSound('ui_click',.38)
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-act="sound"],[data-act="v8-set-sound"],[data-act="v8-reset"]')&&prefs.sound)unlockSound()
});
document.addEventListener('input',e=>{if(e.target.id==='volume8'&&!unlocked)unlockSound()});
document.addEventListener('keydown',e=>{if(!unlocked&&['Enter',' '].includes(e.key))unlockSound()},true);

// Tilt the card's physical layers, keeping the hit area and scroll container stable.
const artTarget='.card.face8,.showcase8,.heroChip>button:first-child,.questbox,.dQuest,.backcard';
document.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return;
 const el=e.target.closest(artTarget);
 if(el&&!el.contains(e.relatedTarget)&&!el.matches('.showcase8'))playSound('card_hover',.25)
});
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!prefs.depth||!prefs.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const el=e.target.closest(artTarget);
 if(!el)return;
 const b=el.getBoundingClientRect();
 const x=Math.max(-.5,Math.min(.5,(e.clientX-b.left)/b.width-.5));
 const y=Math.max(-.5,Math.min(.5,(e.clientY-b.top)/b.height-.5));
 el.style.setProperty('--rx',(-y*17).toFixed(1)+'deg');
 el.style.setProperty('--ry',(x*22).toFixed(1)+'deg');
 el.style.setProperty('--glint',(50+x*100).toFixed(0)+'%')
});
document.addEventListener('pointerout',e=>{
 const el=e.target.closest(artTarget);
 if(el&&!el.contains(e.relatedTarget))for(const k of ['--rx','--ry','--glint'])el.style.removeProperty(k)
});

const edgeMesh='<span class="stock" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
// Pointed leaves and concentric engraved scales are projected onto the play surface.
const carving=document.getElementById?.('realm')?.querySelector('.engraving');
if(carving){
 const circle=r=>'<circle cx="400" cy="400" r="'+r+'"/>';
 const motif='<path d="M400 31Q365 56 400 88Q435 56 400 31ZM400 36V92M400 88Q395 56 353 69Q373 92 400 88Q427 92 447 69Q405 56 400 88M400 93L393 105L400 114L407 105Z"/>';
 const repeat=(n,p)=>Array.from({length:n},(_,j)=>'<g transform="rotate('+360*j/n+' 400 400)">'+p+'</g>').join('');
 carving.innerHTML='<svg viewBox="0 0 800 800" fill="none" stroke="currentColor" stroke-width="1.25">'+
  [383,378,370,307,303,275,270,80,72].map(circle).join('')+
  repeat(24,motif)+repeat(120,'<path d="M400 18V27M400 132V140"/>')+
  repeat(8,'<path d="M400 139 425 315 400 327 375 315Z M400 139V327M430 310Q460 215 529 177Q487 279 450 321"/>')+'</svg>'
}

let galleryFilter='';
const normalizeArt=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const collectionCards=()=>C.map((c,i)=>[c,i]).filter(([,i])=>i!==138);
function galleryCards(){
 const query=normalizeArt(galleryFilter);
 return collectionCards().filter(([c])=>
  normalizeArt([c.name,label(c),c.sphere||c.encounter_set,c.source.number,c.scenario,c.encounter_set==='The Goblins'?scenarios[4]:'',c.id?.startsWith('MEC102-')?'The Dark of Mirkwood':''].join(' ')).includes(query))
}
function galleryMark(c,i){
 if(i<O.raid||painted.includes(i))return '';
 return '<span class="oathMark '+colour(c)+'">'+icon(trait(c,'Spider')?'spider':c.type==='Quest'?'flag':emblem(c.type))+'</span>'
}
function paintGallery(){
 const list=galleryCards();
 return list.map(([c,i])=>btn('v8-art-'+i,
   '<span class="artNo'+i+' sampleArt">'+galleryMark(c,i)+'</span><b>'+attr(c.name)+'</b><small>'+label(c)+' · '+c.source.number+'</small>','sampleButton')
 ).join('')||'<p>Tidak ada kartu yang cocok.</p>'
}
function gallery(last=null){
 if(last===null)galleryFilter='';
 popup('Koleksi kartu',
  '<input id="artSearch" type="search" aria-label="Cari kartu" placeholder="Cari nama, jenis, bidang, atau nomor…" value="'+attr(galleryFilter)+'">'+
  '<div class="artShelf">'+paintGallery()+'</div>','artWindow');
 if(last!==null)focus9(modal.querySelector('[data-act="v8-art-'+last+'"]'))
}
document.addEventListener('input',e=>{
 if(e.target.id!=='artSearch')return;
 galleryFilter=e.target.value;
 modal.querySelector('.artShelf').innerHTML=paintGallery()
});
function viewArt(i){
 const c=C[i],list=galleryCards(),pos=list.findIndex(([,j])=>j===i);
 const move=(by,title)=>btn('v8-art-'+list[(pos+by+list.length)%list.length][1],title,'quiet');
 const numbers=[['threat_cost','Ancaman awal'],['cost','Biaya'],['engagement_cost','Ambang'],['willpower','Tekad'],['attack','Serang'],['defense','Pertahanan'],['hit_points','Nyawa'],['threat','Ancaman'],['quest_points','Kemajuan']];
 const values=numbers.filter(([k])=>c[k]!=null).map(([k,t])=>t+' '+c[k]);
 const kind=[label(c),c.sphere||c.encounter_set,'#'+c.source.number].filter(Boolean).join(' · ');
 const nav=btn('v8-shelf-'+i,'Koleksi','quiet')+(list.length>1?move(-1,'‹ Sebelumnya')+move(1,'Berikutnya ›'):'');
 popup(attr(c.name),'<div class="artNav">'+nav+'</div><div class="fullPlate"><div class="fullArt artNo'+i+(i>=118&&i<=130?' horizontal':'')+'">'+galleryMark(c,i)+'</div><section><div class="cap">'+attr(kind)+'</div><p><b>'+values.join(' · ')+'</b></p><p>'+attr(c.effect_summary||'')+'</p>'+
  (c.shadow_summary?'<p><b>Bayangan</b> · '+attr(c.shadow_summary)+'</p>':'')+
  (c.notes?'<p>'+attr(c.notes)+'</p>':'')+sourceText(i)+'</section></div>','artWindow');
 modal.scrollTop=0
}
