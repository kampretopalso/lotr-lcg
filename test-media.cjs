const fs = require('node:fs');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const html=fs.readFileSync('dist/LOTR-Dark-of-Mirkwood.html','utf8');
const bank=JSON.parse(html.split('<script id="soundBank" type="application/json">')[1].split('</script>')[0]);
const js=html.split('<script>')[1].split('</script>')[0];
assert.equal(Object.keys(bank).length,32);
for(const [name,b64] of Object.entries(bank)){
 const bytes=Buffer.from(b64,'base64');
 assert.deepEqual(bytes,fs.readFileSync('assets/audio/'+(name.startsWith('amb_')?'ambience':name.endsWith('_bgm')||name==='title_theme'?'music':'sfx')+'/'+name+'.mp3'));
 execFileSync('ffmpeg',['-v','error','-xerror','-i','pipe:0','-f','null','-'],{input:bytes,windowsHide:true})
}
const embedded = new Set([...html.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]));
for (const pack of require('./expansions/catalog.json').filter(p=>/^MEC10[2-6]$/.test(p.code))){
 for (const {printId} of pack.cards){
  const bytes=fs.readFileSync('assets/illustrations/'+pack.code+'/'+printId+'.webp');
  assert(embedded.has(bytes.toString('base64')),printId);
 }
}
const node=()=>({style:{setProperty(){}},classList:{remove(){},add(){},toggle(){}},close(){this.open=false},showModal(){this.open=true},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},addEventListener(){}});
const document={body:node(),documentElement:node(),querySelector:node,addEventListener(){}};
const run=new Function('assert','document','window','localStorage','bank',js+`
 assert.equal(new Set(painted).size,317);
 init(setupRoster({party:trios[6],sc:0,seed:3,build:'preset',easy:true}));
 for (const i of Object.keys(oathReprints).map(Number)){
   const c=card(i);
   assert.equal(c.i,oathReprints[i]);
   assert.equal(artIndex(c),i);
   assert.equal(artIndex(publicFace(c)),i);
   assert(inspect(c,'').includes('artNo'+i+' '));
   assert.equal(artIndex(card(c.i)),c.i);
 }
 gallery();
 for(const c of allPrints.filter(c=>/^MEC10[1-6]$/.test(c.product))){
  const i=c.runtime??c.printId;
  assert(painted.includes(i),c.printId);
  assert(printArt(c).includes('sampleArt artNo'+i));
  assert.equal(printArt(c,true).includes('horizontal'),['Quest','Campaign'].includes(c.type));
  showPrinting(c.printId);
  assert(modal.innerHTML.includes('fullArt artNo'+i));
  assert.equal(modal.innerHTML.includes('Pratinjau · Efek'),c.runtime===null);
  assert(!modal.innerHTML.includes('undefined'));
 }
 galleryState.status='active';galleryState.query='the dark of mirkwood';
 assert.equal(galleryCards().length,51);assert(!paintGallery().includes('printMark'));
 for(const {runtime:i} of galleryCards()){
  viewArt(i);assert(modal.innerHTML.includes('MEC102-'));assert(!modal.innerHTML.includes('undefined'))
 }
 galleryState.query='the caves of nibin-dum';
 assert.equal(galleryCards().length,35);
 galleryState.query='eowyn';
 assert.deepEqual(galleryCards().map(c=>c.runtime),[6]);
 const used=new Set(['card_hover','handoff_open','ui_click','ui_save']);
 playSound=name=>{assert(bank[name],name);used.add(name)};
 unlocked=true;
 audioCtx={createGain:()=>({connect(){}})};
 S={phase:0,team:[],threat:2};
 const title=soundtrack()[0];assert.equal(title,'title_theme');used.add(title);
 for(let i=0;i<3;i++){
  setRealm(i,true);
  const key=['mirkwood','anduin','dol_guldur'][i];
  assert.deepEqual(soundtrack(),[key+'_bgm','amb_'+key]);
  soundtrack().forEach(x=>used.add(x));
 }
 S.phase=5;
 assert.deepEqual(soundtrack(),['combat_bgm','amb_dol_guldur']);
 setRealm(3,true);assert.deepEqual(soundtrack(),['combat_bgm','amb_mirkwood']);
 used.add(soundtrack()[0]);
 S.end={win:true};
 assert.deepEqual(soundtrack(),[null,null]);
 for(const kind of Object.keys(cues))scoreScene({kind});
 for(const bow of [true,false])scoreScene({kind:'strike',amount:4,card:{hp:4},bow});
 scoreScene({kind:'defend',amount:1,guards:[{}]});
 actionSound([],[1,0]);actionSound([],[2,1]);
 assert.deepEqual([...used].sort(),Object.keys(bank).sort());
 console.log('All 317 illustrated printings, 32 MP3 files, transitions and cue mappings passed');
`);
run(assert,document,{scrollTo(){},addEventListener(){}},{getItem:()=>null},bank);
