// Catalogue entries have stable print IDs. Only runtime cards have a game index.
const library132=new engineCore.CardCatalog(data.catalog,C);
const collectionCards=()=>C.map((c,i)=>[c,i]).filter(([,i])=>library132.byRuntime.has(i));
const libraryTypes={...types,Hero:'Hero',Campaign:'Kampanye',Treasure:'Harta',
 'Objective-Ally':'Sekutu objektif','Player Side Quest':'Misi sampingan pemain',
 'Encounter Side Quest':'Misi sampingan pertemuan','Ship-Enemy':'Kapal musuh','Ship-Objective':'Kapal objektif'};
const libraryStats=[['threat_cost','Ancaman awal'],['cost','Biaya'],['engagement_cost','Ambang'],
 ['willpower','Tekad'],['attack','Serang'],['defense','Pertahanan'],['hit_points','Nyawa'],
 ['threat','Ancaman'],['quest_points','Kemajuan'],['victory','Kemenangan']];
const perShelf=30,formatCount=n=>n.toLocaleString('id-ID');
const allPrints=library132.entries;
const searchIndex=new Map(allPrints.map(c=>{
 const active=c.runtime===null?null:C[c.runtime];
 return [c,engineCore.searchText([c.name,c.subtitle,c.printId,c.productName,c.number,c.sphere,
  c.traits,c.type,libraryTypes[c.type],c.type==='Hero'?'pahlawan':'',c.subtype,c.encounter,
  active?.name,active?.scenario,active?.encounter_set==='The Goblins'?scenarios[4]:''].join(' '))]
}));
const freshGallery=()=>({query:'',product:'',type:'',sphere:'',status:'',page:0,focus:''});
let galleryState=freshGallery();
function galleryCards(){
 const {query,product,type,sphere,status}=galleryState;
 const words=engineCore.searchText(query).split(/\s+/);
 return allPrints.filter(c=>(!product||product===c.product)&&(!type||type===c.type)&&
  (!sphere||sphere===c.sphere)&&(!status||(status==='active')===(c.runtime!==null))&&
  words.every(word=>searchIndex.get(c).includes(word)))
}
function printBadge(c){
 return c.runtime===null?'<span class="printState">Pratinjau</span>':'<span class="printState available">Aktif</span>'
}
function printArt(c,large=false){
 const i=c.runtime??c.printId,paintedCard=painted.includes(i);
 const cls=(large?'fullArt':'sampleArt')+' '+(paintedCard?'artNo'+i:'previewArt');
 const symbol=({Hero:'star',Ally:'shield',Attachment:'sword',Event:'cards',Quest:'flag',
  Campaign:'book',Location:'mount',Enemy:'combat',Treachery:'eye',Treasure:'coin'})[c.type]||'flag';
 const mark=paintedCard?'':'<span class="printMark '+colour(c)+'">'+icon(symbol)+
   '<strong>'+attr(c.sphere||libraryTypes[c.type])+'</strong><small>'+attr(c.product+' · '+c.number)+'</small></span>';
 return '<span class="'+cls+(paintedCard&&['Quest','Campaign'].includes(c.type)?' horizontal':'')+'">'+mark+'</span>'
}
function gallerySelect(key,title,items){
 const option=(id,text)=>'<option value="'+attr(id)+'"'+(galleryState[key]===id?' selected':'')+'>'+attr(text)+'</option>';
 return '<select aria-label="'+title+'" data-shelf="'+key+'">'+option('',title)+items.map(([id,text])=>option(id,text)).join('')+'</select>'
}
function gallery(reset=true){
 if(reset)galleryState=freshGallery();
 const typesHere=[...new Set(allPrints.map(c=>c.type))];
 const spheres=[...new Set(allPrints.map(c=>c.sphere).filter(Boolean))];
 const filters=gallerySelect('product','Semua produk',library132.products.map(p=>[p.code,p.code+' · '+p.name]))+
  gallerySelect('type','Semua jenis',typesHere.map(t=>[t,libraryTypes[t]]))+
  gallerySelect('sphere','Semua bidang',spheres.map(s=>[s,s]))+
  gallerySelect('status','Semua status',[['active','Aktif'],['preview','Pratinjau']]);
 popup('Koleksi kartu','<div class="catalogIntro"><span>'+library132.products.length+' produk · '+formatCount(allPrints.length)+
  ' cetakan · '+library132.byRuntime.size+' aktif</span>'+btn('v8-allcards','Atur ulang','quiet')+'</div>'+
  '<input id="artSearch" type="search" aria-label="Cari kartu" placeholder="Cari nama, sifat, atau kode kartu…" value="'+attr(galleryState.query)+'">'+
  '<div class="catalogFilters">'+filters+'</div><div id="catalogResults">'+paintGallery()+'</div>','artWindow');
 if(!reset&&galleryState.focus)focus9(modal.querySelector('[data-act="v8-print-'+galleryState.focus+'"]'))
}
function paintGallery(){
 const list=galleryCards(),pages=Math.max(1,Math.ceil(list.length/perShelf));
 const p=galleryState.page=Math.max(0,Math.min(galleryState.page,pages-1));
 const pager=pages>1?'<div class="printPager">'+(p?btn('v8-sheet-'+(p-1),'‹','quiet','Halaman sebelumnya'):'')+
   '<span>'+(p+1)+' / '+pages+'</span>'+(p+1<pages?btn('v8-sheet-'+(p+1),'›','quiet','Halaman berikutnya'):'')+'</div>':'';
 const result='<div class="catalogIntro"><small role="status">'+formatCount(list.length)+' cetakan · '+
   formatCount(list.reduce((n,c)=>n+c.quantity,0))+' salinan</small>'+pager+'</div>';
 const rows=list.slice(p*perShelf,(p+1)*perShelf).map(c=>btn('v8-print-'+c.printId,
   printArt(c)+'<b>'+attr(c.name)+'</b><small>'+attr(libraryTypes[c.type])+' · ×'+c.quantity+'</small>'+
   '<small>'+attr(c.product+' #'+c.number)+'</small>'+printBadge(c),'sampleButton catalogTile')).join('');
 return result+(rows?'<div class="artShelf">'+rows+'</div>'+pager:'<p>Tidak ada hasil. Coba hapus satu filter atau pilih Atur ulang.</p>')
}
function galleryPage(page,scroll=true){
 galleryState.page=page;
 modal.querySelector('#catalogResults').innerHTML=paintGallery();
 if(scroll){modal.scrollTop=0;const body=modal.querySelector('.body');if(body)body.scrollTop=0}
}
document.addEventListener('input',e=>{
 if(e.target.id!=='artSearch')return;
 galleryState.query=e.target.value;galleryPage(0,false)
});
document.addEventListener('change',e=>{
 const key=e.target.dataset?.shelf;
 if(!['product','type','sphere','status'].includes(key))return;
 galleryState[key]=e.target.value;galleryPage(0,false)
});
function viewArt(i){
 const entry=library132.byRuntime.get(i);
 if(entry)showPrinting(entry.printId)
}
function showPrinting(id){
 const c=library132.byPrint.get(id);
 if(!c)return;
 const idx=c.runtime,active=idx===null?null:C[idx],list=galleryCards(),pos=list.indexOf(c);
 if(pos>=0){galleryState.page=Math.floor(pos/perShelf);galleryState.focus=id}
 const move=(delta,title)=>btn('v8-print-'+list[(pos+delta+list.length)%list.length].printId,title,'quiet');
 const nav=btn('v8-shelf','‹ Koleksi','quiet')+(pos>=0&&list.length>1?move(-1,'Sebelumnya')+move(1,'Berikutnya ›'):'');
 const values=libraryStats.filter(([k])=>c[k]!=null).map(([k,t])=>'<span>'+t+' <b>'+attr(c[k])+'</b></span>').join('');
 const kind=[c.unique?'◆ Unik':'',libraryTypes[c.type],c.sphere,c.subtype,c.stage,c.encounter].filter(Boolean).join(' · ');
 const name=active?.name||c.name;
 const text=(t,klass='')=>t?'<p class="'+klass+'">'+attr(t)+'</p>':'';
 const other=library132.related(c).filter(k=>k!==c);
 const more=other.map(k=>btn('v8-print-'+k.printId,'<span>'+attr(k.productName+' · #'+k.number)+
   '<small>'+attr([libraryTypes[k.type],k.sphere,k.traits].filter(Boolean).join(' · '))+'</small></span>'+
   '<span>'+(k.version===c.version?'Cetak ulang':'Versi lain')+'</span>','choice relatedCard')).join('');
 const detail=active?text(active.effect_summary)+text(active.shadow_summary&&'Bayangan · '+active.shadow_summary)+text(active.notes)+sourceText(idx):
  '<p class="catalogNote">Pratinjau · Efek belum diaktifkan untuk permainan. Teks asli dalam bahasa Inggris.</p>'+
  '<div lang="en">'+text(c.keywords&& !c.text?.includes(c.keywords)?c.keywords:'')+text(c.text)+text(c.shadow)+
    (c.reverse?'<strong>Sisi belakang</strong>'+text(c.reverse):'')+'</div>';
 const copies=library132.copies(c);
 popup(attr(name),'<div class="artNav">'+nav+'</div><div class="fullPlate printDetail">'+printArt(c,true)+
  '<section>'+printBadge(c)+'<h3>'+attr(c.productName)+'</h3><small>'+attr(id)+' · ×'+c.quantity+
  (c.easy!=null?' · Mudah ×'+c.easy:'')+(copies!==c.quantity?' · Total versi ini ×'+copies:'')+
  '</small>'+text(kind,'catalogKind')+text(c.subtitle)+text(c.traits,'printTraits')+
  '<div class="printStats">'+values+'</div>'+detail+'</section></div>'+
  (more?'<section class="relatedPrints"><h3>Cetakan dan versi dengan judul sama</h3>'+more+'</section>':''),'artWindow')
}
