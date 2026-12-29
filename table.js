
let duoPlaying=false,lobby=null,duoEdit=null,seenBy=null,coHist=[],coIt,coConfig,coSaved=true,coPrev=new Map();
const duoKey='lotr08-duo-',marker='lotr08-active';
const dBtn=(a,t,c='quiet')=>btn('co-'+a,t,c);
const newDuoSeat=(ids,sc=0)=>({ids:[...ids],list:buildDeck(ids,sc),auto:true,support:true,name:'Otomatis'});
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
function resumeDuoOnLoad(){
 try{let id=localStorage.getItem(marker),file=duoList().find(x=>x.config.id===id);if(file){duoLoad(file);return true}}catch(e){console.error(e)}
 return false
}
function resetView(){
 modal.close();modal.innerHTML='';hideTip();tip.innerHTML='';cache.clear();app.classList.remove('showInventory');window.scrollTo(0,0)
}
function duoHome(campaign=false){forgetScenes();
 duoPlaying=false;duoEdit=null;rest=null;editRest=false;selecting=true;
 const files=duoList(),gift=files.find(f=>f.reward&&!files.some(y=>y.config.camp?.legacyFrom===(f.config.camp.origin||f.config.id)));
 lobby={focus:0,gift:gift&&(gift.config.camp.origin||gift.config.id),seats:[newDuoSeat(trios[4]),newDuoSeat(trios[5]),newDuoSeat([3,5,7])],sc:campaign==='mini'?3:0,mini:campaign==='mini',campaign:!!campaign,first:0,easy:true,detail:false};
 renderLobby()
}
// Fill each seat without changing previously selected heroes or hand-built decks.
const seatIcons=['king','bow','shield','star'];
function resizeParty(n){
 if(lobby.previous||![2,3,4].includes(n))return;
 let b=lobby;
 while(b.seats.length<n){
 const used=b.seats.flatMap(s=>s.ids),preferred=b.seats.length===2?[3,5,7]:[2,8,10];
 const ids=[];
 for(const i of [...preferred,...heroIds]){
  if(pool132.isHero(i)&&!pool132.has([...used,...ids],i))ids.push(i);
  if(ids.length===3)break
 }
 b.seats.push(newDuoSeat(ids,b.sc))
 }
 b.seats.length=n;b.focus=Math.min(b.focus,n-1);if(b.first>=n)b.first=0;renderLobby()
}
function bench(p,j,i){
 if(lobby.previous)return false;
 const q=lobby.seats.findIndex(s=>s.ids.includes(i));return q!==-1&&q!==p
}
function rebuildSeat(s){
 if(s.auto&&!s.ids.includes(null)){s.list=buildDeck(s.ids,lobby.sc);s.name=presetFor(s.ids)>=6?decks[presetFor(s.ids)]:'Otomatis'}
}
function reserveFallback(){
 const {seats,camp,previous}=lobby;
 if(!previous)return;
 camp.personal??=seats.map(()=>0);
 const occupied=seats.flatMap(s=>s.ids);
 if(heroIds.some(i=>(i>=E.celeborn?camp.lorien:i<D.dain||camp.durin)&&!pool132.has([...occupied,...previous.flat(),...camp.fallen],i)))return;
 seats.forEach((s,p)=>s.ids.forEach((v,j)=>{
 if(v!=null)return;
 let id=previous[p][j];s.ids[j]=id;camp.fallen=camp.fallen.filter(k=>k!==id);camp.personal[p]++;
 (lobby.savedHeroes??=[]).push(C[id].name+' · P'+(p+1));
 }))
}
function seatChanges(p){
 let {previous,seats,camp}=lobby;
 return previous?seats[p].ids.filter((i,j)=>i!=null&&previous[p][j]!==i&&!camp.fallen.includes(previous[p][j])).length:0
}
function penalty2(){
 return (lobby.camp?.penalty||0)+(lobby.previous?sum(lobby.seats,(s)=>s.ids.filter((i,j)=>i!=null&&i!==lobby.previous[lobby.seats.indexOf(s)][j]).length):0)
}
function legalHero(p,j,i){
 let {previous,seats,camp}=lobby;
 if((previous && (i>=E.celeborn?!camp.lorien:i>=D.dain && !camp.durin))||!pool132.isHero(i)||pool132.has(seats.flatMap(s=>s.ids),i)||pool132.has(camp?.fallen||[],i))return false;
 if(previous){
 let old=previous[p][j];if(i===old)return true;
 if(!camp.fallen.includes(old)&&seats.some(s=>s.ids.includes(null)))return false;
 if(pool132.has(previous.flat(),i))return false;
 if(!camp.fallen.includes(old)&&old===seats[p].ids[j]&&seatChanges(p))return false
 }
 return true
}
const lobbyValid=()=>lobby.seats.every((s,p)=>!s.ids.includes(null)&&seatChanges(p)<=1&&deckStatus(s.ids,s.list).ready)&&pool132.distinct(lobby.seats.flatMap(s=>s.ids));
function drawSeat(p){
 let s=lobby.seats[p],missing=s.ids.includes(null),st=missing?null:deckStatus(s.ids,s.list),pen=penalty2()+(lobby.camp?.personal?.[p]||0);
 return `<section class="seatPane d${p}">
 <div class="seatIntro"><h2>${icon(seatIcons[p])} Pemain ${p+1}</h2>
 <button class="leaderBtn" aria-pressed="${lobby.first===p}" data-act="co-first-${p}">${icon('flag')} ${lobby.first===p?'Pemain pertama':'Jadikan pertama'}</button></div>
 <div class="sixHeroes">${s.ids.map((i,j)=>{
 let old=lobby.previous?.[p][j],c=C[i];
 return `<div class="heroChip artNo${i} ${c?.sphere||'red'}"><button data-act="co-choose-${p}-${j}" aria-label="${i==null?'Ganti '+C[old].name:'Ganti '+c.name}">${i==null?icon('heart'):badge(i)}${frame}<b>${c?.name||C[old].name}</b><small>${c?c.sphere:'Gugur · ganti'}</small>${c?stats(rawHero(i)):''}<span>${icon('swap')} Ganti</span></button>${c?util('co-bio-'+i,'info','Detail '+c.name):''}</div>`}).join('')}</div>
 <div class="deckRow"><div><b>${icon('cards')} ${!s.name||!s.auto&&s.name==='Otomatis'?(lobby.previous?'Dek bab sebelumnya':'Dek manual'):attr(s.name)} · ${s.list.length} kartu</b><small>${missing?'Ganti pahlawan gugur sebelum mulai.':st.message+(st.outside.length?' · '+st.outside.length+' jenis di luar bidang':'')+' · Ancaman '+squadThreat(s.ids)+(pen?' + '+pen+' = '+(squadThreat(s.ids)+pen):'')}</small></div>${!missing?dBtn('edit-'+p,'Edit dek','dbGold'):''}</div>
 <div class="miniTools">${!lobby.previous&&ownsDurin&&trios[6].every(i=>!lobby.seats.some((x,q)=>q!==p&&x.ids.includes(i)))?dBtn('durin-'+p,'Dwarves of Durin · 50'):''}${!lobby.previous&&ownsElves&&trios[7].every(i=>!lobby.seats.some((x,q)=>q!==p&&x.ids.includes(i)))?dBtn('elves-'+p,'Elves of Lórien · 50'):''}${!missing?dBtn('list-'+p,'Lihat isi')+dBtn('auto-'+p,'Susun otomatis')+dBtn('load-'+p,'Dek saya'):''}</div>
 ${(lobby.camp?.support||lobby.gift&&lobby.campaign&&!lobby.mini)?dBtn('support-'+p,(s.support!==false?'✓ ':'＋ ')+'Mendor’s Support','textAction'):''}
 </section>`
}
function renderLobby(){
 setRealm(lobby.sc);
 resetView();selecting=true;duoPlaying=false;document.body.classList.remove('dplaying','editing','camping');document.body.classList.add('settingUp','dlobby');
 let b=lobby,prep=b.previous,c=b.camp;
 if(prep){reserveFallback();duoSave(b)}
 const count=b.seats.length,slotCount=archiveRows().length;
 const names=['Dua','Tiga','Empat'];
 const seatTabs=b.seats.map((s,p)=>`<button class="seatTab d${p}" data-act="co-focus-${p}" aria-pressed="${p===b.focus}"><b>${icon(seatIcons[p])} Pemain ${p+1} ${b.first===p?icon('flag'):''}</b><span>${s.ids.map(i=>C[i]?.name||'Ganti hero').join(' · ')}</span><small>${s.ids.includes(null)?'Ganti hero gugur':!deckStatus(s.ids,s.list).ready?'Periksa dek':s.list.length+' kartu · '+(squadThreat(s.ids)+penalty2()+(b.camp?.personal?.[p]||0))+' ancaman'}</small></button>`).join('');
 app.innerHTML=`<div class="setupbar duoNav"><div class="brand">${icon('tree')}<div>The Lord of the Rings<small>KOOPERATIF · V1.5.3 UJI</small></div></div>
 <div class="miniTools">${util('v8-home','home8','Menu utama')+dBtn('solo',icon('undo')+'Solo')+dBtn('archive',icon('book')+'Simpanan'+(slotCount?' · '+slotCount:''))+btn('v8-train',icon('flag')+'Latihan','quiet')+dBtn('help',icon('info')+'Cara bermain')}</div></div>
 <div class="dSetup">${setupHeading(prep?'Siapkan bab '+(chapterNo(b,b.sc)) :names[count-2]+' pemain, satu misi',prep?'Ganti hero gugur lebih dulu. Tiap pemain boleh menukar satu hero lain. Setiap pergantian menambah 1 ancaman awal untuk semua pemain.':'Pilih jumlah pemain, lalu tekan nama pemain untuk mengatur tiga hero dan deknya.')}
 ${prep?restoredBetween12():'<div class="playersBar">'+seg('co-size-',['2 pemain','3 pemain','4 pemain'],count-2)+durinToggle('co-ownership')+elvesToggle('co-elfpack')+'</div>'}
 <div class="seatTabs" style="--n:${count}">${seatTabs}</div>
 <div class="partyEditor">${drawSeat(b.focus)}<aside class="seatPane lesson">
 <div class="cap">${b.campaign?(b.mini?'Mini-kampanye':'Mirkwood Paths')+' · Bab '+chapterNo(b,b.sc):'Skenario '+(chapterNo(b,b.sc))} · ${b.easy?'Mudah':'Standar'}</div>
 <h2>${scenarios[b.sc]}</h2>
 <p>${['Mulai dengan Forest Spider dan Old Forest Road. Setelah tahap kedua, satu dari dua jalur dipilih acak.', 'Buka '+count+' kartu saat persiapan. Kalahkan semua Hill Troll. Tahap kedua membuka '+(count+1)+' kartu per misi. Tahap akhir membuka '+(count*2)+' berurutan, lalu lewati pembukaan rutin.', 'Rebut tiga objektif dan selamatkan satu tawanan. Pada dua tahap awal, seluruh tim hanya boleh memainkan satu sekutu per ronde.', 'The Dark of Mirkwood · Jelajahi Goblin Trail dan kalahkan Goblin Troop.', 'Empat tahap. Pasang Cave Torch, runtuhkan Cracked Pillar dan selamatkan para tawanan.'][b.sc]}</p>
 <p><b>${(b.easy?[27,32,30,25,28]:[36,47,41,33,36])[b.sc]} kartu dasar</b> sebelum penyiapan · ${count} kartu per misi biasa jika semua pemain bertahan.</p>
 <div class="turnRibbon">${b.seats.map((_,i)=>'<span class="d'+((b.first+i)%count)+'">P'+(((b.first+i)%count)+1)+'</span>').join(' → ')}</div>
 <small>Urutan ronde pertama · Bendera bergeser setiap ronde.</small>
 </aside></div>
 ${prep?`<div class="dPool"><h3>${scenarios[b.sc]}</h3>${dBtn('journal','Jurnal kampanye','textAction')}${b.savedHeroes?.length?`<p>Cadangan habis. Hero yang kembali memberi +1 ancaman permanen hanya untuk pemiliknya · ${b.savedHeroes.join(' / ')}</p>`:''}<p>Penalti tim +${penalty2()} · Gugur · ${partyNames(c.fallen)||'Tidak ada'}</p>
 ${c.mini?pathSummary(c.paths):`<p>Beban · ${C[c.burden].name} ${b.sc===2&&c.prison!=null?' · Tawanan '+C[c.prison].name:''}</p>${c.items.map(([i,h])=>C[i].name+' · '+C[h].name).join(' / ')}`}${c.full&&b.sc>=3?'<p>'+(withMendor(c)?'Mendor ikut bersama pemain pertama.':'Mendor tidak ikut.')+'</p>'+pathSummary(c.paths):''}</div>`:
 `<div class="sceneLine">${[...scenarios,'Mirkwood Paths','The Dark of Mirkwood'].map((t,i)=>`<button class="area${i===6?3:i===5?0:i} ${(b.mini?6:b.campaign?5:b.sc)===i?'chosen':''}" data-act="co-scenario-${i===6?6:i===5?3:sceneCommand(i)}" aria-pressed="${(b.mini?6:b.campaign?5:b.sc)===i}"><div class="vista"><span>${icon(sceneBrief[i]?.[3]||'flag')}</span></div><div><small>${i===6?'Mini · 2 bab':i===5?'5 bab':i===4?'4 tahap':sceneBrief[i][1]+' · '+sceneBrief[i][2]}</small><b>${t}</b></div></button>`).join('')}</div>`}
 <div class="coLaunch"><div>${prep?dBtn('home','Rombongan baru'):seg('co-level-',['Mudah','Standar'],+!b.easy)}<small>${b.easy?'Bekal awal +1 per hero dan lebih sedikit kartu pertemuan.':'Pakai seluruh dek pertemuan standar.'}</small></div>
 <div>${seg('co-detail-',['Ringkas','Rinci'],+b.detail)}<small>${b.detail?'Lebih banyak kesempatan untuk aksi.':'Lebih sedikit jeda saat bergiliran.'}</small></div>
 <button class="primary" data-act="co-start" ${lobbyValid()?'':'disabled'}>${prep?'Mulai bab '+(chapterNo(b,b.sc)):b.campaign?'Mulai kampanye':count===2?'Mulai berdua':'Mulai · '+count+' pemain'} ${icon('next')}</button></div>
 <p class="dNote">${prep&&!coSaved?'Penyimpanan browser gagal.':b.mini?'Dua bab · Satu Adaptation per pemain. Token, aksi dan beban dicatat di jurnal.':b.campaign?'Lima bab berurutan · Pahlawan, bantuan dan beban tersimpan di jurnal.':'Pemain pertama memutuskan pilihan tim dan berganti setiap ronde. Pilih bendera untuk mengubah urutan awal.'}</p></div>`
}
function chooseHero2(p,j){
 let i=lobby.seats[p].ids[j];
 popup('Pemain '+(p+1)+' · '+(i!=null?'Ganti '+C[i].name:'Pilih pengganti'),`<p>Setiap hero hanya boleh dipakai satu pemain. ${lobby.previous?'Selesaikan penggantian hero gugur terlebih dahulu.':'Pilih hero rekan untuk bertukar. Dek otomatis kedua pemain akan menyesuaikan.'}</p><div class="coHeroes">${heroIds.filter(k=>lobby.previous?(k>=E.celeborn?lobby.camp.lorien:k<D.dain||lobby.camp.durin):inCollection(k)).map(k=>{const c=C[k];return `<button data-act="co-pick-${p}-${j}-${k}" class="${c.sphere}" ${legalHero(p,j,k)||bench(p,j,k)?'':'disabled'}>${badge(k)}<span><b>${c.name}</b><small>${c.sphere} · ${c.threat_cost} ancaman</small><small>${pool132.has(lobby.camp?.fallen||[],k)?'Gugur':lobby.seats.some(s=>s.ids.includes(k))?(bench(p,j,k)?'Tukar dengan P':'Dipakai P')+(1+lobby.seats.findIndex(s=>s.ids.includes(k))):heroRole(k)}</small></span></button>`}).join('')}</div>`,'coWide')
}
function duoLoad(file){
 if(!file||!Array.isArray(file.hist))throw Error('Simpanan tidak lengkap.');
 if(!file.prep)return startDuo(file.config,file.hist,file);
 coConfig=file.config;markSession(coConfig,file);
 coHist=file.hist;
 coIt=coop.game(coConfig);
 P=replayChoices(coIt,coIt.next().value,coHist);
 checkRestoredGame(file);
 lobby=structuredClone(file.prep);
 renderLobby()
}
function startDuo(config,history=[],bookmark=null){forgetScenes();
 resetView();selecting=false;cfg=null;it=null;hist=[];duoPlaying=true;coConfig=config;markSession(config,bookmark);coHist=[...history];seenBy=null;coPrev.clear();
 document.body.classList.remove('dlobby','editing','camping');document.body.classList.add('settingUp','dplaying');
 coIt=coop.game(config);P=coIt.next().value;
 P=replayChoices(coIt,P,coHist);
 checkRestoredGame(bookmark);
 duoSave();showDuo()
}
function face2(c,hand=false){
 return tile(c,hand).replace('data-act="c','data-act="co-card-').replace('class="card ','class="card '+(coPrev.has(c.u)?'':'arriving '))
}
function row2(a,empty='',hand=false){
 return `<div class="dRail ${hand?'dHand':''}">${a.length?a.map(c=>face2(c,hand)).join(''):`<small>${empty}</small>`}</div>`
}
function coHeader(p){
 return `<div class="coHeader"><div class="brand">${icon('tree')}<div>Ronde ${S.round}<small>KOOPERATIF · 1.5.3 UJI</small></div></div><div class="coSteps">${phases.map((t,i)=>`<span class="${!S.setting&&i===S.phase?'on':''}">${icon(phaseIcons[i])}${t}</span>`).join('')}</div>
 <div class="miniTools">${sceneButton()+util('co-log','log','Riwayat dan efek')+util('co-help','info','Cara bermain')+util('co-lock','eye','Tutup tangan')+util('co-menu','menu','Menu kooperatif')}</div></div>`
}
function lockDuo(){
 if(!P||!duoPlaying)return;
 const previous=seenBy;
 seenBy=null;coPrev.clear();resetView();clearScene();
 app.innerHTML=handoff12(P.p,previous);
 app.querySelector('.relay12 h1')?.focus?.({preventScroll:true})
}
function coBoard(p,s){
 let a=coop.mine(p),f=coop.foes(p);
 return `<section class="coSide d${p} ${seenBy===p?'isPlaying':''}"><div class="sideTitle">
 <b>${S.first===p?icon('flag'):''}Pemain ${p+1}${s.out?' · Tereliminasi':seenBy===p?' · Kamu':''}</b>
 <span title="Ancaman">${icon('eye')} ${s.threat}/50</span><span title="Bekal">${icon('coin')} ${sum(a,h=>h.r)}</span>
 <span title="Kartu tangan">${icon('cards')} ${s.handCount}</span><button data-act="co-bin-${p}">Dek ${s.deckCount} · Buang ${s.discardCount}</button></div>
 ${row2([...a,...f],s.out?'Pemain lain melanjutkan misi.':'Tidak ada karakter.')}</section>`
}
function prisonerNotice(){
 return '<div class="prisonNotice" role="alert">Pemain yang mengendalikan tawanan tereliminasi. Tim perlu mengulang skenario untuk memenuhi syarat penyelamatan di tahap kedua.'+
  dBtn('again','Ulangi skenario','choice')+'</div>'
}
function coOptions(){
 if(P.mode==="graduated")return report8();
 const help=assist12();
 let p=P.p,sel=P.mode==='select',act=P.mode==='action',cards=P.opts.filter(o=>o.c);
 let indices=P.opts.map((o,k)=>k).filter(k=>!act||!P.opts[k].c||(P.opts[k].c.type==='Attachment'||P.opts[k].c.i===M.guilt)&&!coop.seat(p).hand.includes(P.opts[k].c));
 const suggested=nextLesson();if(suggested)indices=indices.filter(k=>k!==suggested.k);
 if(sel||P.mode==='target')indices.sort((a,b)=>Number(!!P.opts[a].c)-Number(!!P.opts[b].c));
 return `<div class="cap">Pemain ${p+1} · ${S.setting?'Persiapan awal':phases[S.phase]}</div><h2>${attr(P.title)}</h2>${help?assistPanel12(help):'<p>'+attr(decisionText12(P))+'</p>'}
 ${act&&cards.length?'<small>Tekan kartu yang berpendar untuk melihat efek dan menggunakannya.</small>':''}
 ${strip12()}${coach8()}${coachButton12()}<div class="coChoices ${P.title==='Pilih Adaptation'?'pathChoices':''}">${indices.map(k=>{
 let o=P.opts[k];return `<button class="${k===0&&!o.c&&(!help||help.selected.length)?'primary':'choice'}" data-act="co-do-${k}"><span>${P.sel?.includes(o.c)?icon('check'):''}${attr(coLabel12(o,help))}</span>${o.sub?`<small>${attr(o.sub)}</small>`:''}</button>`
 }).join('')}</div>`
}
function shortcuts(active){
 const jump=(name,text,cls='')=>'<button class="'+cls+'" data-jump="'+name+'">'+text+'</button>';
 return '<nav class="quickTable" aria-label="Pindah area">'+jump('decision','Aksi')+
  jump('coStage','Area')+S.players.map((_,p)=>jump('coSide.d'+p,'P'+(p+1),p===active?'mine':'')).join('')+
  jump('handDeck','Tangan')+'</nav>'
}
document.addEventListener('click',event=>{
 const jump=event.target.closest('[data-jump]');
 if(!jump||!duoPlaying||seenBy===null)return;
 const panel=app.querySelector('.'+jump.dataset.jump);
 if(panel){if(panel.closest('.coRight'))panel.closest('.coRight').scrollTop=0;panel.scrollIntoView({block:'start',behavior:'instant'});panel.querySelector('button')?.focus({preventScroll:true})}
});
function showDuo(){
 setRealm(S.sc,true);
 resetView();
 if(S.end){
 seenBy=null;let c=S.end.win&&S.cfg.camp?coop.summary():null;
 app.innerHTML=`<div class="passScreen d0"><div class="passIcon">${icon(S.end.win?'star':'shield')}</div><div class="cap">Ronde ${S.round} · ${scenarios[S.sc]}</div>
 <h1>${S.end.win?'Menang · Misi berhasil':'Kalah · Permainan berakhir'}</h1><p>${S.end.msg}</p>
 <p>${S.players.map((s,p)=>'P'+(p+1)+' · '+s.threat+' ancaman'+(s.out?' · Tereliminasi':'')).join(' &nbsp; / &nbsp; ')}</p>
 ${S.end.win?'<p>Skor tim <b>'+coop.score()+'</b> · Poin kemenangan <b>'+victory()+'</b></p>':''}
  ${c&&(c.mini||c.full&&S.sc>=3)?pathSummary(c.paths,c.completed):''}
  ${c?.full&&S.sc===4?'<p>Kampanye selesai · 5 bab · Skor total '+sum(c.log,x=>x.points)+'</p>':''}
  ${c&&S.sc===2?'<p>'+(c.full?'Bab 3 selesai · ':'Kampanye selesai · Tiga bab dimenangkan. ')+(c.reward?'Mendor bertahan.':'Mendor meninggalkan permainan.')+'</p>':''}
 ${c?S.sc+1<campaignEnd(c)?dBtn('next',S.sc===2?'Lanjut ke The Oath · Bab 4':'Siapkan bab berikutnya','primary'):dBtn('journal','Lihat akhir kampanye','primary'):dBtn('retry','Ulangi skenario','primary')}
 ${c&&!c.full&&S.sc===2?dBtn('next','Lanjut ke The Oath · Bab 4','choice'):''}
  ${(c&&S.sc+1<campaignEnd(c)?dBtn('journal','Jurnal kampanye'):'')+dBtn('log','Riwayat dan efek')+dBtn('home','Kembali ke rombongan')+btn('v8-home','Menu utama','choice')}</div>`;return
 }
 if(P.p!==seenBy)return lockDuo();
 const p=P.p,view=coIt.viewFor(seenBy),hand=coIt.handFor(seenBy),q=C[S.q];
 if(view.active!==seenBy)return lockDuo();
 app.innerHTML=coHeader(p)+shortcuts(p)+`<div class="dBoard ${S.players.length>2?'manySeats':''}">
 <div class="coMain"><div class="coStage">
 <button class="dQuest artNo${S.q} area${S.sc}" data-act="co-quest">${frame}<div class="vista"></div><small>${stageLabel()}</small><b>${q.name}</b><span>${goal()?S.progress+' / '+goal()+' kemajuan':S.q===B.chasm?pillarLabel():S.q===120?'Kalahkan Ungoliant’s Spawn':'Kalahkan semua musuh'}</span><i><em style="width:${goal()?Math.min(100,100*S.progress/goal()):0}%"></em></i></button>
 <div class="stageRow"><div class="sideTitle"><b>Area ancaman</b><span>${icon('star')} ${planPrompts.get(P)?.panel==='quest'?questProjection(P).force:will()} tekad</span><span>${icon('eye')} ${danger()} ancaman</span><button data-act="co-enc">Dek ${S.enc.length} · Buang ${S.ed.length}</button></div>
 ${row2([...(S.loc?[S.loc]:[]),...S.stage],S.setting?'Menunggu semua pemain siap.':'Area aman')}</div></div>
 <div class="coTeams">${view.players.map((player,j)=>coBoard(j,player)).join('')}</div>
 <section class="handDeck d${p}"><div class="sideTitle"><b>${icon('cards')} Tangan Pemain ${p+1} · ${hand.length}</b><span>${coSaved?'Tersimpan otomatis':'Penyimpanan gagal'}</span>${dBtn('lock',icon('eye')+' Tutup tangan')}</div>
 ${row2(hand,'Tangan kosong',true)}</section></div>
 <div class="coRight d${p}"><section class="decision">${resumed12.has(P)?'<details class="loaded12"><summary>Permainan dimuat · '+attr(P.title)+'</summary>'+recovery12()+summaryLink12()+'</details>':''}${S.lostPrisoner?prisonerNotice():''}${coOptions()}</section>
 <button class="coLast" data-act="co-log"><small>${icon('log')} Riwayat dan efek ${icon('next')}</small>${S.log.slice(-3).reverse().map(l=>`<span>${attr(l.msg)}</span>`).join('')||'<span>Enam kartu awal per pemain.</span>'}</button>
 </div></div>`;
 highlight8();if(prefs.motion)animateDuo();
 for(let row of $$('.dRail')){let el=row.querySelector('.tutor8')||row.querySelector('.lit');if(el&&el.offsetLeft+el.offsetWidth>row.clientWidth)row.scrollLeft=el.offsetLeft-12}
}
function desc2(c){
 return `<div class="details ${colour(c)}"><div class="cap">${label(c)} · ${c.sphere||c.encounter_set||'Kampanye'}${c.unique?' · Unik':''}${c.cost!=null?' · Biaya cetak '+c.cost:''}</div>${stats(c)}
 <p>${attr(c.effect_summary)}</p>${c.shadow_summary?`<p><b>Bayangan</b> · ${attr(c.shadow_summary)}</p>`:''}
 ${c.notes?`<p>${attr(c.notes)}</p>`:''}${c.guard?`<p>Dijaga oleh ${c.guard.name}.</p>`:''}
 ${c.owner!=null&&c.owner!==c.ctrl?`<p>Pemilik · P${c.owner+1} · Pengendali · P${c.ctrl+1}</p>`:''}
 ${S?.players&&c.u!=null?explainStats(c):''}${sourceText(artIndex(c))}</div>`
}
function coRead(c,extra=''){
 const plan=handPlan12(c);
 let actions='';
 if(P&&seenBy===P.p)for(let x of [c,...c.a]){
 let k=optionFor(x);if(k>=0)actions+=dBtn('do-'+k,plan&&x===c?'Mainkan · '+paymentLabel(plan.q):(P.mode==='action'?'Gunakan ':'Pilih ')+x.name,'primary')
 }
 if(plan?.reason&&!actions)actions='<p>'+attr(plan.reason)+'</p>';
 popup(c.name,inspect(c,desc2(c)+extra+c.a.map(a=>'<h3>'+a.name+'</h3>'+desc2(a)).join('')+costOnCard12(c,plan)+actions),'inspect8')
}
function coLog(){
 popup('Riwayat dan efek',summaryLink12()+S.log.slice().reverse().map(l=>`<div class="entry"><small>Ronde ${l.r} · ${phases[l.p]}</small>${attr(l.msg)}${l.i!=null?`<details><summary>Aturan · ${C[l.i].name}</summary>${desc2(rawHero(l.i))}</details>`:''}</div>`).join('')||'Belum ada efek di meja.')
}


function duoAction(a){
 try{
 let [op,k,m,n]=a.split('-'),p=+k,j=+m,i=+n;
 if(op==='home')return duoHome();
 if(op==='solo'){
 resetView();duoPlaying=false;document.body.classList.remove('dplaying','dlobby');document.body.classList.add('settingUp');selecting=true;
 try{
 localStorage.removeItem(marker);
 const active=localStorage.getItem('lotr09-current-campaign');
 let file=(active&&read8(journeyPrefix+active))||read8(saveKey);
 if(file&&!cfg){resumeStory(file.active?JSON.parse(localStorage.getItem(journeyPrefix+file.active)):file);return}
 }catch{}
 return configPage()
 }
 if(op==='archive')return archive8();
 if(op==='resume')return duoLoad(duoList().find(x=>x.config.id===a.slice(7)));
 if(op==='help')return popup('Bermain bergantian',`<p>Tekan ikon putar ulang di atas meja untuk melihat kembali efek terakhir. Sentuh adegan untuk melewatinya. Suara dan gerak dapat diatur lewat menu.</p><p>Setiap pemain memakai tiga pahlawan berbeda dan satu dek. Bendera menandai pemain pertama. Saat diminta, serahkan perangkat sebelum menekan <b>Buka tangan saya</b>.</p>
 <h3>Satu misi, satu tim</h3><p>Semua pemain menerima bekal dan kartu. Pada Persiapan, tekan kartu berpendar untuk membacanya dan pilih Mainkan. Pilih peserta misi bergiliran, lalu bandingkan tekad bersama dengan ancaman area. Kekurangan menaikkan ancaman masing-masing.</p>
 <p>Pemain pertama memilih lokasi. Kalian boleh menghadapi satu musuh per orang. Musuh lain mendekat bergiliran sesuai ambang. Setiap pemain menanggung musuhnya sendiri.</p>
 <h3>Menolong rekan</h3><p>Saat diserang, pilih Minta Sentinel tanpa menunjuk pembela. Rekan pertama yang setuju memakai satu Sentinel siap akan membela. Jika semua lewat, satu pahlawan pemain yang diserang menanggung semua luka.</p><p>Untuk serangan bersama, pilih minimal satu penyerang lalu konfirmasi. Setiap rekan yang bisa membantu memilih karakter Ranged siap dan mengonfirmasi, atau melewati bantuan tanpa memilih karakter. Semua peserta serangan lelah. Pertahanan musuh dihitung sekali. Karakter Ranged juga dapat menyerang musuh rekan saat giliran menyerang sendiri.</p><p> Pemilik kartu dan pengendalinya bisa berbeda. Efek yang menyebut “kamu” merujuk pada pengendali.</p>
 <p>Ikon mata berarti ancaman, bintang berarti tekad, koin berarti bekal. Tekan kartu untuk membaca teks Indonesia atau sumber Inggris. Ketika satu pemain kehilangan semua hero atau mencapai 50 ancaman, pemain yang tersisa melanjutkan misi. Pada pemulihan, bendera berpindah.</p>
 <p>Mode Ringkas menggabungkan beberapa jeda aksi. Mode Rinci memberi kesempatan tambahan. Penyimpanan lokal melindungi giliran dari pandangan sekilas, tanpa kata sandi.</p>${dBtn('close','Mengerti','primary')}`);
 if(op==='close'){modal.close();return}
 if(op==='menu')return popup('Menu kooperatif',`<p>${scenarios[S.sc]} · Ronde ${S.round} · Pemain pertama P${S.first+1}</p><p>${coSaved?'Setiap pilihan tersimpan di browser ini.':'Penyimpanan browser gagal.'}</p>
 ${dBtn('close','Kembali','primary')+hubControls()+dBtn('help','Cara bermain','choice')+(S.campaign?dBtn('journal','Jurnal kampanye','choice'):'')+(seenBy!==null?dBtn('log','Riwayat dan efek','choice'):'')+dBtn('book','Koleksi '+collectionCards().length+' kartu','choice')+dBtn('again','Ulangi skenario','choice')+dBtn('home','Rombongan baru','choice')+dBtn('solo','Ke mode solo','choice')}`);
 if(op==='book')return popup('Koleksi '+collectionCards().length+' kartu',collectionCards().map(([c,i])=>`<details><summary>${c.name}</summary>${inspect(rawHero(i),desc2(rawHero(i)))}</details>`).join(''));
 if(op==='bio')return popup(C[p].name,inspect(rawHero(p),desc2(rawHero(p)),'inspect'),'inspect8');
 if(op==='log'&&summaryAccess12())return coLog();
 if(op==='lock')return lockDuo();
 if(op==='open'){if(!duoPlaying||!P||S.end||seenBy!==null)return;seenBy=P.p;return showDuo()}
 if(op==='card'){
 let c=cache.get(p);if(!c||seenBy!==P?.p)return;
 let k=optionFor(c);if(k>=0&&['select','target'].includes(P.mode))return duoAction('do-'+k);
 return coRead(c)
 }
 if(op==='do'){
 if(!P||P.p!==seenBy||!P.opts[p])return;
 const advice=nextLesson(),help=assist12();
 if(advice&&help?.helper&&p!==advice.k&&!P.opts[p].c&&!help.selected.length){
  const result=help.next!=null?'P'+(help.next+1)+' mendapat kesempatan membantu.':help.guard?'Jika ada luka, satu pahlawan P'+(help.f.seat+1)+' menerima semuanya tanpa pertahanan.':'Serangan dilanjutkan tanpa tambahan darimu.';
  return popup('Lewati bantuan '+help.name+'?', '<p>'+result+'</p><p>Urutan latihan akan berakhir. Ronde ini tetap berjalan dalam mode bebas.</p>'+btn('close','Kembali ke latihan','primary')+btn('v8-free-'+p,'Lewati dan main bebas','choice'))
 }
 if(advice&&p!==advice.k&&!(P.mode==='action'&&P.opts[p].c&&coop.seat(P.p).hand.includes(P.opts[p].c)&&P.opts[p].c.i===P.opts[advice.k].c?.i))return popup('Pilihan lain', '<p>Latihan memakai urutan tetap agar kamu bisa mencoba bantuan antarpemain. Kamu bisa kembali ke petunjuk atau melanjutkan pilihan ini tanpa panduan.</p>'+btn('close','Kembali ke petunjuk','primary')+btn('v8-free-'+p,'Pakai pilihan ini dan main bebas','choice'));
 return resolveWithScenes(()=>{P=coIt.respond(seenBy,p).value;coHist.push(p);duoSave();showDuo()})
 }
 if(op==='quest')return coRead({...rawHero(S.q),p:S.progress},`<p>${S.q===B.chasm?pillarLabel():'Kemajuan · '+S.progress+' / '+goal()}${S.sc===2?' · Objektif '+held()+'/3 · '+(S.lostPrisoner?'Tawanan tereliminasi':S.prison?'Tawanan '+S.prison.name:'Tawanan bebas'):''}</p>${oathObjective()}${S.campaign?desc2(rawHero(campaignCard(S.sc))):''}`);
 if(op==='bin'||op==='enc'){
 let a=op==='bin'?[...coop.seat(p).dead,...coop.seat(p).bin]:S.ed;
 return popup('Tumpukan buangan',[...a].reverse().map(c=>`<details><summary>${c.name}</summary>${desc2(c)}</details>`).join('')||'<p>Belum ada kartu.</p>')
 }
 if(op==='again')return popup('Ulangi skenario?',`<p>Bab ini dimulai dari awal dengan dek dikocok ulang.</p>${dBtn('retry','Ulangi','primary')+dBtn('close','Batal')}`);
 if(op==='retry')return coConfig.lesson8?lesson8(coConfig.seats.length):startDuo({...coConfig,seed:seed(),id:S.end?.win?chronicleId():coConfig.id});
 if(op==='journal')return duoJournal();
 if(op==='next'){
 if(!S.end?.win||!coConfig.camp||S.sc===4)return;
 if(S.sc===2)coConfig=branchForOath(coConfig);
 let c=coop.summary();lobby=structuredClone(coConfig);lobby.focus=0;lobby.previous=lobby.seats.map(s=>[...s.ids]);lobby.sc++;lobby.camp=c;lobby.campaign=true;if(c.mini)lobby.mini=true;
 if(c.full)lobby.full=true;
 for(let s of lobby.seats){s.auto=false;s.ids=s.ids.map(i=>c.fallen.includes(i)?null:i)}
 return renderLobby()
 }
 let b=lobby,s=b.seats[p];
 if(op==='elfpack')toggleElves();
 if(op==='elves'&&s&&!b.previous&&ownsElves&&trios[7].every(i=>!b.seats.some((x,q)=>q!==p&&x.ids.includes(i))))Object.assign(s,newDuoSeat(trios[7],b.sc),{name:decks[7]});
 if(op==='ownership')toggleDurin();
 if(op==='durin'&&s&&!b.previous&&ownsDurin&&trios[6].every(i=>!b.seats.some((x,q)=>q!==p&&x.ids.includes(i))))Object.assign(s,newDuoSeat(trios[6],b.sc),{name:decks[6]});
 if(op==='focus'&&s)b.focus=p;
 if(op==='size'&&!b.previous){
 const count=p+2;
 if(b.seats.slice(count).some(x=>!x.auto))return popup('Kurangi jumlah pemain?', '<p>Dek khusus pemain yang keluar akan dilepas dari meja. Dek di Dek saya tetap tersimpan.</p>'+dBtn('resize-'+count,'Lepas pemain','primary')+dBtn('close','Batal'));
 return resizeParty(count)
 }
 if(op==='resize')return resizeParty(p);
 if(op==='first')b.first=p;
 if(op==='level')b.easy=!p;
 if(op==='detail')b.detail=!!p;
 if(op==='support')s.support=s.support===false;
 if(op==='scenario'&&!b.previous){b.mini=p===6;b.campaign=p===3||b.mini;b.sc=setupScenario(p);for(let x of b.seats)if(x.auto)x.list=buildDeck(x.ids,b.sc)}
 if(op==='choose')return chooseHero2(p,j);
 if(op==='pick'&&bench(p,j,i)){
 let other=b.seats.find(x=>x.ids.includes(i));other.ids[other.ids.indexOf(i)]=s.ids[j];s.ids[j]=i;rebuildSeat(other);rebuildSeat(s)
 }else if(op==='pick'&&legalHero(p,j,i)){s.ids[j]=i;rebuildSeat(s)}
 if(op==='list')return showList(b.camp?.support&&s.support!==false?[...s.list,132]:s.list,s.ids);
 if(op==='auto'&&!s.auto)return popup('Susun ulang dek?',`<p>Ganti dek Pemain ${p+1} dengan susunan yang sesuai dengan pahlawan dan skenario ini?</p>${dBtn('fill-'+p,'Susun otomatis','primary')+dBtn('close','Batal')}`);
 if(op==='auto'||op==='fill')Object.assign(s,newDuoSeat(s.ids,b.sc));
 if(op==='load')return popup('Dek saya · Pemain '+(p+1),'<p>Memuat isi dek tanpa mengganti pahlawan. Sesuaikan kartu yang berbeda bidang di Edit dek.</p>'+dbRead().map((x,j)=>dBtn('use-'+p+'-'+j,attr(x.name)+' · '+x.list.length+' kartu','choice')).join('')+dBtn('edit-'+p,'Edit dan simpan dek sendiri','primary'));
 if(op==='use'){let x=dbRead()[j];Object.assign(s,{list:[...x.list],auto:false,name:x.name})}
 if(op==='edit'){
 duoEdit=p;buildState={step:2,sc:b.sc,ids:[...s.ids],style:'custom',custom:{list:[...s.list],name:s.name}};
 document.body.classList.remove('dlobby');return dbBegin({list:s.list,name:s.auto?'Dek P'+(p+1)+' · '+domains(s.ids):s.name})
 }
 if((op==='start'||op==='legacy')&&lobbyValid()){
 if(op==='start'&&b.campaign&&!b.mini&&!b.camp&&b.gift)return popup('Bantuan Mendor', '<p>Gunakan hadiah kampanye sebelumnya sekarang? Setiap pemain dapat menyertakan satu Mendor’s Support sejak bab pertama. Jika dilewati, hadiah tetap tersedia.</p>'+dBtn('legacy-1','Sertakan bantuan','primary')+dBtn('legacy-0','Mulai tanpa bantuan','choice')+dBtn('close','Kembali'));
 const gift=op==='legacy'&&p===1?b.gift:undefined;
 const id=b.id||chronicleId();
 let camp=b.campaign?{...(b.camp||{durin:ownsDurin||b.seats.some(s=>s.ids.some(i=>i>=D.dain&&i<E.celeborn)),lorien:ownsElves||b.seats.some(s=>s.ids.some(i=>i>=E.celeborn)),log:[],fallen:[],items:[],support:!!gift,legacyFrom:gift,...(b.mini?{mini:true,origin:id}:{full:true,origin:id}),rangerFrom:rangerGift()}),penalty:penalty2()}:null;
 return startDuo({seats:structuredClone(b.seats),first:b.first,sc:b.sc,detail:b.detail,easy:b.easy,seed:seed(),camp,id})
 }
 renderLobby()
 }catch(e){console.error(e);popup('Periksa permainan','<p>'+attr(e.message)+'</p>'+dBtn('close','Kembali','primary')+dBtn('archive','Simpanan','choice'))}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&duoPlaying&&seenBy!==null)lockDuo()});


function duoJournal(){
 const c=!duoPlaying&&lobby?.previous?lobby.camp:S.end?.win?coop.summary():{...S.cfg.camp,paths:S.paths};
 const now=!duoPlaying&&lobby?.previous?penalty2():c.penalty;
 popup('Jurnal kampanye',`<div class="cap">${c.mini?'The Dark of Mirkwood':'Mirkwood Paths'} · ${c.log.length} / ${campaignLength(c)} bab selesai</div>
 <p>Penalti tim +${now}${c.personal?.some(Boolean)?' · Tambahan pribadi '+c.personal.map((n,i)=>'P'+(i+1)+' +'+n).join(' / '):''} · Pahlawan gugur · ${partyNames(c.fallen)||'Tidak ada'}</p>
 ${c.log.map(x=>`<article class="ruleEntry"><h3>${scenarios[x.sc]}</h3><p>${C[x.stage].name} · Ronde ${x.round}${x.points!=null?' · Skor '+x.points:''}</p>
 ${x.threat.map((n,p)=>`<p>P${p+1} · ${x.heroes?partyNames(x.heroes[p])+' · ':''}Ancaman ${n}</p>`).join('')}
 ${x.dead.length?`<p>Gugur · ${partyNames(x.dead)}</p>`:''}</article>`).join('')}
 ${c.prison!=null?`<p>Tawanan tercatat · ${C[c.prison].name}</p>`:''}
 ${c.items.map(([i,h])=>`<p>${C[i].name} · ${C[h].name}</p>`).join('')}
 ${c.support?'<p>Mendor’s Support tersedia untuk masing-masing dek.</p>':''}
 ${c.burden?'<p>Beban · '+C[c.burden].name+'</p>':''}
 ${c.full&&c.log.length>=3&&!c.completed?'<p>'+(withMendor(c)?'Mendor bergabung sejak awal bab 4 dan 5.':'Mendor tidak ikut.')+'</p>':c.reward?'<p>Mendor bertahan. Mendor’s Support boleh dibawa sejak bab pertama kampanye kooperatif berikutnya.</p>':''}
 ${c.mini||c.full?pathSummary(c.paths||S.paths,c.completed):''}<h3>Aturan kampanye</h3>${campaignCards(c).map(i=>`<details><summary>${C[i].name}</summary>${desc2(rawHero(i))}</details>`).join('')}
 ${dBtn('close','Kembali','primary')}`)
}



function animateDuo(){
 const next=new Map(),anim=prefs.motion&&typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let [u,c] of cache){
 let state={d:c.d,t:c.t,r:c.r,inHand:coop.seat(seenBy).hand.includes(c),power:[wp(c),atk(c),def(c),risk(c),hp(c)].join('.')};
 next.set(u,state);let before=coPrev.get(u);if(!anim||!before)continue;
 let el=$('[data-u="'+u+'"]');if(!el?.animate)continue;
 if(before.inHand&&!state.inHand)el.animate([{transform:'translateY(70px) scale(.75)',opacity:0},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
 if(state.d!==before.d){
 const tint=state.d>before.d?'#ff6659':'#7ef4b7';
 el.animate([{boxShadow:'0 0 28px 5px '+tint},{boxShadow:'none'}],{duration:720,delay:220})
 }else if(state.power!==before.power||state.r!==before.r)el.animate([{filter:'brightness(1)'},{filter:'brightness(1.8) saturate(1.5)'},{filter:'brightness(1)'}],480)
 }
 coPrev=next
}
