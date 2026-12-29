// Portable checkpoints. Never load DOM, live game objects or storage keys from a file.
const journalFormat='lotr-journal-13', journalLimit=500000;
function journalCheck(ok,msg='Isi jurnal tidak valid atau tidak lengkap.'){
 if(!ok)throw Error(msg)
}
function journalCode(payload){
 // Detect accidental damage, not proof of authorship.
 let crc=-1;
 for(const c of new TextEncoder().encode(JSON.stringify(payload))){
  crc^=c;
  for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 return ((crc^-1)>>>0).toString(16).padStart(8,'0')
}
function packJournal(f){
 const config=f.config||f.cfg;
 journalCheck(config?.camp&&!practiceFile(f),'Pilih simpanan kampanye.');
 const payload={kind:f.config?'coop':'solo',round:f.round,phase:f.phase,win:f.win,
  data:f.config?{config:f.config,hist:f.hist,rules:f.rules,prep:f.prep?{
   sc:f.prep.sc,seats:f.prep.seats,first:f.prep.first,detail:f.prep.detail,focus:f.prep.focus
  }:null}:encodeCampaign(f)};
 return {format:journalFormat,payload,check:journalCode(payload)}
}
function downloadJournal(f){
 try{
  const cfg=f.config||f.cfg,blob=new Blob([JSON.stringify(packJournal(f))],{type:'application/json'});
  journalCheck(blob.size<=journalLimit,'Ukuran jurnal melebihi 500 KB.');
  const a=document.createElement('a');
  a.download='LOTR-'+(cfg.camp.mini?'Mini':cfg.camp.full?'Mirkwood':'Inti')+'-'+(cfg.seats?.length||1)+'P-Bab'+chapterNo(cfg.camp,cfg.sc)+'-R'+(f.round||1)+'-'+Date.now()+'.json';
  a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }catch(err){archive8(attr(err.message))}
}
const jNum=(v,max=100000,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const jHero=pool132.isHero,jUnique=a=>new Set(a).size===a.length;
const jArray=(a,test,max=100)=>Array.isArray(a)&&a.length<=max&&a.every(v=>test(v));
const jId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
function jPaths(x,n,afterOath){
 const idx=p=>jNum(p,n-1);
 journalCheck(x&&jNum(x.tokens)&&jArray(x.adapt,i=>M.adapt.includes(i),n)&&jUnique(x.adapt)
  &&jArray(x.used,i=>x.adapt.includes(i),n)&&jUnique(x.used)
  &&jArray(x.burdens,i=>[M.stalk,M.guilt].includes(i),2)&&jUnique(x.burdens)
  &&jArray(x.ranger,idx,n)&&jUnique(x.ranger)&&jArray(x.waste,idx,n)
  &&jArray(x.spent||[],a=>Array.isArray(a)&&a.length===2&&idx(a[0])&&[M.waste,M.ranger].includes(a[1])));
 if(afterOath)journalCheck(x.adapt.length===n&&jArray(x.hosts,jHero,n)&&x.hosts.length===n&&x.burdens.includes(M.stalk)&&x.burdens.includes(M.guilt)===(x.tokens>=6),'Adaptation atau beban The Oath tidak lengkap.');
 else journalCheck(!x.adapt.length&&!x.burdens.length&&!x.tokens);
 return {tokens:x.tokens,adapt:x.adapt,used:x.used,burdens:x.burdens,ranger:x.ranger,waste:x.waste,
  ...(afterOath?{hosts:x.hosts}:{}),...(x.spent?{spent:x.spent}:{})}
}
function jCamp(c,sc,n,id){
 journalCheck(c&&['mini','full','support','reward','legacy'].every(k=>c[k]==null||typeof c[k]==='boolean'));
 const mini=c.mini===true,full=c.full===true;
 journalCheck(!(mini&&full)&&jNum(sc,campaignEnd(c)-1,mini?3:0)&&Array.isArray(c.log)&&c.log.length===sc-(mini?3:0),'Urutan bab kampanye tidak cocok.');
 const log=c.log.map((r,j)=>{
  journalCheck(r.sc===j+(mini?3:0)&&jNum(r.round,10000,1)&&[[120,121],[124],[127],[O.rear]][r.sc].includes(r.stage)
   &&jArray(r.threat,t=>jNum(t),n)&&r.threat.length===n&&jArray(r.heroes,a=>jArray(a,jHero,3)&&a.length===3,n)&&r.heroes.length===n
   &&pool132.distinct(r.heroes.flat())&&jArray(r.dead,i=>jHero(i)&&r.heroes.flat().includes(i),3*n)
   &&jNum(r.penalty??0)&&jNum(r.points??0,1000000,-10000),'Catatan hasil bab tidak cocok.');
  return {sc:r.sc,round:r.round,dead:r.dead,stage:r.stage,threat:r.threat,penalty:r.penalty??0,heroes:r.heroes,points:r.points,
   ...(r.paths?{paths:jPaths(r.paths,n,r.sc===3)}:{})}
 });
 journalCheck(jArray(c.fallen,jHero,heroIds.length)&&pool132.distinct(c.fallen)&&c.fallen.every(i=>log.some(r=>r.dead.includes(i)))
  &&jArray(c.items,a=>Array.isArray(a)&&a.length===2&&[133,137].includes(a[0])&&jHero(a[1]),24)
  &&jNum(c.penalty??0)&&(!c.personal||jArray(c.personal,v=>jNum(v),n)&&c.personal.length===n)
  &&(c.prison==null||jHero(c.prison))&&(c.burden==null||[135,136].includes(c.burden)));
 const out={log,fallen:c.fallen,items:c.items,penalty:c.penalty??0,support:!!c.support,origin:jId(c.origin)?c.origin:id};
 if('lorien' in c){journalCheck(typeof c.lorien==='boolean');out.lorien=c.lorien}
 if('durin' in c){journalCheck(typeof c.durin==='boolean');out.durin=c.durin}
 if(mini)out.mini=true;
 if(full)out.full=true;
 for(const k of ['legacyFrom','rangerFrom'])if(c[k]!=null){journalCheck(jId(c[k]));out[k]=c[k]}
 for(const k of ['reward','legacy'])if(k in c)out[k]=!!c[k];
 for(const k of ['personal','prison','burden'])if(c[k]!=null)out[k]=c[k];
 if(c.paths||sc===4)out.paths=jPaths(c.paths,n,sc===4);
 if(sc>=3)requirePaths(out,sc);
 if(sc===4)journalCheck(JSON.stringify(out.paths)===JSON.stringify(log.at(-1)?.paths),'Kumpulan kartu tidak cocok dengan jurnal The Oath.');
 return out
}
function jSeats(rows,n,prep=false){
 journalCheck(Array.isArray(rows)&&rows.length===n);
 const seats=rows.map(s=>{
  journalCheck(jArray(s.ids,i=>jHero(i)||prep&&i===null,3)&&s.ids.length===3);
  const st=deckStatus(s.ids.includes(null)?trios[0]:s.ids,s.list);
  journalCheck(prep||st.ready,'Dek belum siap dimainkan.');
  journalCheck(s.name==null||typeof s.name==='string'&&s.name.length<=100);
  return {ids:s.ids,list:s.list,auto:!!s.auto,support:s.support!==false,name:s.name||'Dek pemain'}
 });
 journalCheck(pool132.distinct(seats.flatMap(s=>s.ids).filter(i=>i!==null)),'Pahlawan ganda.');
 return seats
}
function jPrep(config,x,state){
 const n=config.seats.length,camp=coop.summary(state);
 journalCheck(x.sc===config.sc+1&&x.sc<campaignEnd(camp)&&jNum(x.first,n-1));
 const rows=jSeats(x.seats,n,true);
 // Rebuild the transition, including automatic replacements when no spare hero exists.
 const group={...structuredClone(config),camp,campaign:true,previous:config.seats.map(s=>s.ids.slice()),
  sc:x.sc,detail:!!x.detail,first:x.first,focus:jNum(x.focus,n-1)?x.focus:0};
 if(camp.mini)group.mini=true;
 if(camp.full)group.full=true;
 for(const s of group.seats){s.auto=false;s.ids=s.ids.map(i=>camp.fallen.includes(i)?null:i)}
 reserveFallback(group);
 for(const missing of [true,false])for(const [p,s] of rows.entries())for(const [j,i] of s.ids.entries()){
  const old=group.seats[p].ids[j];
  if((old===null)!==missing||old===i)continue;
  journalCheck(i!==null&&legalHero(p,j,i,group),'Penggantian pahlawan tidak sesuai dengan jurnal.');
  group.seats[p].ids[j]=i;reserveFallback(group)
 }
 for(const [p,s] of rows.entries())journalCheck(String(group.seats[p].ids)===String(s.ids));
 group.seats=rows;
 return group
}
function unpackJournal(x){
 const old=x?.format==='lotr-campaign-06';
 journalCheck(old||x?.format===journalFormat,'Format jurnal tidak didukung.');
 if(!old)journalCheck(x.payload&&journalCode(x.payload)===x.check,'Berkas berubah atau rusak. Gunakan salinan yang utuh.');
 const box=old?{kind:'solo',data:x}:x.payload,d=box.data;
 let f,state;
 if(box.kind==='coop'){
  const c=d.config,n=c.seats.length,id=chronicleId();
  journalCheck(jNum(n,4,2)&&jNum(c.first,n-1)&&jNum(c.seed,4294967295)&&typeof c.easy==='boolean'
   &&jArray(d.hist,k=>jNum(k),30000)&&[undefined,11,12,13,14,15].includes(d.rules));
  const camp=jCamp(c.camp,c.sc,n,id),seats=jSeats(c.seats,n);
  journalCheck(!seats.some(s=>s.ids.some(i=>pool132.has(camp.fallen,i))),'Pahlawan gugur ada di meja.');
  const config={id,seats,first:c.first,sc:c.sc,easy:c.easy,detail:!!c.detail,seed:c.seed,camp};
  const replay=prepareSession(config,d.hist,d);
  state=replay.state;
  f={config:replay.config,hist:replay.history,rules:d.rules};
  if(d.prep)f.prep=jPrep(config,d.prep,state);
  if(state.end?.win&&state.sc+1===campaignEnd(camp))f.completed=coop.summary(state)
 }else{
  journalCheck(box.kind==='solo');
  ({file:f,state}=rebuildCampaign(d))
 }
 if(!old){
  journalCheck((box.round===undefined||jNum(box.round,10000,1))&&(box.phase===undefined||jNum(box.phase,6))&&[undefined,null,true,false].includes(box.win),'Penanda ronde, fase, atau hasil tidak lengkap.');
  engineCore.verifyPosition(state,box)
 }
 engineCore.verifyPosition(state,f);
 return {...f,win:state.end?.win??null,round:state.round,phase:state.phase,copy:true,time:Date.now()}
}
let journalPending=null;
function confirmJournal(file){
 journalPending=file;
 const c=file.config||file.cfg,n=c.seats?.length||1,r=file.rest||file.prep;
 const chapter=r?.sc??c.sc,done=chapter>=campaignEnd(c.camp)||file.win&&c.sc+1===campaignEnd(c.camp);
 const step=done?'Kampanye selesai':r?'Persiapan bab '+chapterNo(c.camp,chapter):file.win===true?'Bab dimenangkan':file.win===false?'Bab gagal':'Ronde '+file.round+' · '+phases[file.phase];
 popup('Pulihkan jurnal?', '<div class="cap">'+(c.camp.mini?'Mini-kampanye':c.camp.full?'Mirkwood Paths':'Kampanye inti')+' · '+n+' pemain · '+(c.easy?'Mudah':'Standar')+'</div><h3>'+scenarios[Math.min(chapter,campaignEnd(c.camp)-1)]+'</h3><p>'+step+' · '+(c.camp.log.length+Number(!!file.win))+' dari '+campaignLength(c.camp)+' bab selesai.</p><p>Jurnal akan disimpan sebagai salinan terpisah. Pilih Muat untuk melanjutkan. Simpanan lama tetap ada.</p>'+btn('v8-recover','Simpan salinan','primary')+btn('v8-files','Batal','choice'))
}
function recoverJournal(){
 const f=journalPending;if(!f)return archive8();
 try{
  const key='lotr08-copy-'+chronicleId();
  journalCheck(localStorage.getItem(key)===null);
  localStorage.setItem(key,JSON.stringify(f))
 }catch{return archive8('Gagal menyimpan salinan. Periksa izin dan ruang penyimpanan browser, lalu impor ulang.')}
 archive8('Jurnal dipulihkan sebagai salinan. Pilih Muat untuk bermain dari salinan baru.')
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='journalFile')return;
 const file=e.target.files?.[0];if(!file)return;
 const picker=e.target;picker.value='';
 try{
  journalCheck(file.size<=journalLimit,'Ukuran berkas kampanye melebihi 500 KB.');
  const raw=await file.text();if(!picker.isConnected||!modal.open)return;
  confirmJournal(unpackJournal(JSON.parse(raw)))
 }catch(err){popup('Periksa berkas kampanye','<p>'+attr(err instanceof SyntaxError?'Berkas JSON tidak terbaca.':err.message)+'</p><p>Simpanan yang ada tetap utuh.</p>'+btn('v8-files','Kembali','choice'))}
})

// Store decisions, never executable state or pre-rendered journal entries.
function encodeChapter(cfg,hist,rules=rulesFor(cfg)){
 return {...([11,12,13,14,15].includes(rules)?{rules}:{}),heroes:[...heroSet(cfg)],list:[...listFor(cfg)],name:cfg.customName||'Dek rombongan',seed:cfg.seed,attempt:cfg.attempt||1,detail:!!cfg.detail,include:cfg.camp.include!==false,hist:[...hist]}
}
function encodeCampaign(file){
 const c=file.cfg.camp,r=file.rest;
 return {format:'lotr-campaign-06',...(typeof c.lorien==='boolean'?{lorien:c.lorien}:{}),...(typeof c.durin==='boolean'?{durin:c.durin}:{}),easy:!!file.cfg.easy,legacy:!!c.legacy,...(c.legacyFrom?{legacyFrom:c.legacyFrom}:{}),...(c.mini?{mini:true,origin:c.origin||c.id}:c.full?{full:true,origin:c.origin||c.id}:{}),...(c.rangerFrom?{ranger:true,rangerFrom:c.rangerFrom}:{}),
 chapters:[...(c.history||[]),encodeChapter(file.cfg,file.hist,file.rules??null)],
 prep:r?{ids:r.ids,list:r.list,name:r.name,include:r.camp.include!==false,editor:file.editor}:null}
}
function exportStory(file){return downloadJournal(file)}
function readCampaign(x){return rebuildCampaign(x).file}
function rebuildCampaign(x){
 let conf,between=null,editor=null,choices,state;
 const check=v=>{if(!v)throw Error('Data kampanye tidak valid atau berbeda versi.')};
 function readDeck(ids,d){
 check(d&&typeof d.name==='string'&&d.name.length<=100);
 deckStatus(ids,d.list);return {list:[...d.list],name:d.name}
 }
 function changeParty(r,d){
 check(Array.isArray(d.heroes)&&d.heroes.length===3);
 for(let j=0;j<3;j++)if(d.heroes[j]!==r.ids[j])chooseMember(r,j,d.heroes[j]);
 Object.assign(r,readDeck(r.base,d));r.camp.include=d.include!==false
 }
 check(x?.format==='lotr-campaign-06'&&Array.isArray(x.chapters)&&x.chapters.length>=1&&!(x.mini&&x.full)&&x.chapters.length<=campaignLength(x));
 check(!x.origin||jId(x.origin));check(!x.rangerFrom||jId(x.rangerFrom));check(x.legacyFrom==null||jId(x.legacyFrom));
 let id=chronicleId();
 for(const [sc,d] of x.chapters.entries()){
 check([undefined,11,12,13,14,15].includes(d.rules));validateHeroes(d.heroes);check(Number.isInteger(d.seed)&&d.seed>=0&&d.seed<4294967296);
 check(Array.isArray(d.hist)&&d.hist.length<=10000&&Number.isSafeInteger(d.attempt)&&d.attempt>0);
 if(!sc)conf=setupRoster({sc:x.mini?3:0,seed:d.seed,easy:!!x.easy,build:'custom',party:d.heroes,camp:{...freshCamp(d.heroes,id,!x.mini&&!!x.legacy),...(typeof x.lorien==='boolean'?{lorien:x.lorien}:{}),...(typeof x.durin==='boolean'?{durin:x.durin}:{}),...(x.legacyFrom?{legacyFrom:x.legacyFrom}:{}),...(x.mini||x.full?{...(x.mini?{mini:true}:{full:true}),origin:typeof x.origin==='string'?x.origin:id}:{}),rangerFrom:x.ranger&&typeof x.rangerFrom==='string'?x.rangerFrom:undefined},list:readDeck(d.heroes,d).list,customName:d.name});
 else{changeParty(between,d);conf=nextConfig(between,d.seed)}
 Object.assign(conf,{explain:true,detail:!!d.detail,attempt:d.attempt});
 choices=d.hist;
 const replay=prepareSession(conf,choices,d);
 state=replay.state;conf=replay.config;
 between=null;
 if(sc+1<x.chapters.length||x.prep){
 check(state.end?.win);between=conclude(state);between.camp.history=[...(conf.camp.history||[]),encodeChapter(conf,choices)]
 }
 }
 if(x.prep&&between.sc<campaignEnd(between.camp)){
 changeParty(between,{...x.prep,heroes:x.prep.ids});
 if(x.prep.editor){validateHeroes(between.ids);editor=readDeck(between.ids,x.prep.editor)}
 }
 return {state,file:{cfg:conf,hist:[...choices],rules:x.chapters.at(-1).rules,rest:between,editor,sound}}
}
