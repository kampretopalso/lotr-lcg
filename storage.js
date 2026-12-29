// Browser slots contain only configurations, choices and campaign metadata.

const saveKey='lotr-solo-v08';

const read8=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};

// The campaign library is independent of both the deck library and solo saves.
const journeyPrefix='lotr-solo-v08-camp-';

const duoKey='lotr08-duo-',marker='lotr08-active';

// Keep old v0.8 keys readable. One slot per training table, independent of real games.
const practiceKey='lotr09-practice-';
const soloSlot=c=>c.lesson?practiceKey+'1':c.sc===3?'lotr-oath-solo':c.sc===4?'lotr-caves-solo':saveKey;
const coopSlot=c=>c.lesson8?practiceKey+c.seats.length:duoKey+c.id;
function practiceFile(f){return !!(f.cfg?.lesson||f.config?.lesson8)}
function archiveRows(){
 const solo=read8(saveKey),rows=[...duoList(),...campaignCopies()];
 if(solo?.cfg&&!solo.cfg.camp)rows.push(solo);
 const oath=read8('lotr-oath-solo');if(oath?.cfg?.sc===3)rows.push(oath);
 const caves=read8('lotr-caves-solo');if(caves?.cfg?.sc===4)rows.push(caves);
 for(const n of [1,2,3,4]){
  const f=read8(practiceKey+n);
  if(!f||!practiceFile(f))continue;
  // Do not duplicate a legacy lesson that has been resumed in its new slot.
  const old=rows.findIndex(r=>practiceFile(r)&&(n===1?r.cfg?.lesson:r.config?.id===f.config?.id));
  if(old!==-1)rows.splice(old,1);
  rows.push(f)
 }
 try{
  for(let j=0;j<localStorage.length;j++){
   const key=localStorage.key(j);
   if(key?.startsWith('lotr08-copy-')){
    const f=read8(key);if(f?.cfg||f?.config)rows.push(f)
   }
  }
 }catch{}
 return rows.sort((a,b)=>b.time-a.time||Number(!!b.copy)-Number(!!a.copy))
}

function campaignCopies(){
 let a=[];
 try{for(let i=0;i<localStorage.length;i++){
 let key=localStorage.key(i);if(!key.startsWith(journeyPrefix))continue;
 try{let v=JSON.parse(localStorage.getItem(key));if(v?.cfg?.camp?.id&&key===journeyPrefix+v.cfg.camp.id&&Array.isArray(v.hist))a.push(v)}catch{}
 }}catch{}
 return a.sort((x,y)=>y.time-x.time)
}
function save(){
 let active=cfg?.camp?.id,session={cfg,hist,rules:rulesFor(cfg),sound,time:Date.now(),round:S.round,phase:S.phase,win:S.end?.win??null};
 try{
 if(!duoPlaying)localStorage.removeItem(marker);if(active){
 const bookmark={...session,rangerGift:S.end?.win&&S.paths?.high<40?(cfg.camp.origin||active):undefined,reward:!!(S.end?.win&&(cfg.camp.full?S.sc===4&&cfg.camp.reward:S.sc===2&&(S.team.some(by(131))||S.mendor))),time:Date.now(),round:S.round,phase:S.phase,rest,editor:editRest?restDraft:null,outcome:S.end?.win===true?'won':S.end?'lost':'playing'};
 localStorage.setItem(journeyPrefix+active,JSON.stringify(bookmark));
 localStorage.setItem('lotr09-current-campaign',active)
 }else if(cfg){
  const older=read8(saveKey);
  if(!cfg.lesson&&older?.cfg?.lesson&&!read8(practiceKey+'1'))localStorage.setItem(practiceKey+'1',JSON.stringify(older));
  localStorage.setItem(soloSlot(cfg),JSON.stringify(session));
  if(!cfg.lesson)localStorage.removeItem('lotr09-current-campaign')
 }
 saved=true
 }catch{saved=false}
}

function duoList(){
 let a=[];try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k?.startsWith(duoKey))try{let x=JSON.parse(localStorage.getItem(k));if(x?.config?.id&&k===duoKey+x.config.id)a.push(x)}catch{}}}catch{}
 return a.sort((a,b)=>b.time-a.time)
}
function duoSave(prep=null){
 const reward=!!(S.end?.win&&S.campaign&&(coConfig.camp.full?S.sc===4&&coConfig.camp.reward:S.sc===2&&(S.team.some(by(131))||S.mendor)));
 try{
 localStorage.setItem(coopSlot(coConfig),JSON.stringify({config:coConfig,hist:coHist,rules:rulesFor(coConfig),reward,rangerGift:S.end?.win&&S.paths?.high<40?(coConfig.camp.origin||coConfig.id):undefined,completed:S.end?.win&&S.campaign&&S.sc+1===campaignEnd(S.cfg.camp)?coop.summary():undefined,time:Date.now(),round:S.round,phase:S.phase,prep,win:S.end?.win??null}));
 localStorage.setItem(marker,coConfig.id);coSaved=true
 }catch{coSaved=false}
}
