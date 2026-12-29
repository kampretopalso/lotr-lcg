const fs = require('node:fs'), path = require('node:path');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {cards} = require('./cards.json');
const root = 'assets/illustrations', cache = '.art-cache';
const key = name => name.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
const files = new Map();
for(const file of fs.readdirSync(root,{recursive:true}).sort()){
  if(!/\.jpe?g$/i.test(file)) continue;
  const id = key(path.parse(file).name);
  if(files.has(id)) throw Error('Ilustrasi ganda: '+file);
  files.set(id,file);
}

fs.mkdirSync(cache,{recursive:true});
const ids = [], csv = ['number,title,file'], styles = [], seen = new Set();
// Share one embedded image across identical reprints, without merging the cards.
const images = new Map();
function register(i,bytes,land=-1){
  const data = bytes.toString('base64');
  if(!images.has(data)) images.set(data,{selectors:[]});
  const image=images.get(data);
  image.selectors.push('.artNo'+i);
  if(land>=0){
    styles.push(':root{--land'+land+':url("data:image/webp;base64,'+data+'")}');
    image.land=land;
  }
  ids.push(i);
}
for(const [i,c] of cards.entries()){
  const number = String(c.source.number).padStart(3,'0');
  const file = files.get(key(c.name)) ?? files.get(number);
  if(!file||seen.has(file)) throw Error('Periksa ilustrasi '+number+' '+c.name);
  const src = path.join(root,file);
  const width = [118,129,130].includes(i) ? 1728 : i>=118 && i<128 ? 960 : i===0 ? 832 : 512;
  const hash = createHash('sha256').update(fs.readFileSync(src)).digest('hex').slice(0,16);
  const out = path.join(cache,i+'-'+hash+'-'+width+'-q82.webp');
  if(!fs.existsSync(out)){
    const bytes = execFileSync('ffmpeg',['-v','error','-threads','2','-i',src,'-frames:v','1',
      '-vf','scale='+width+':-2:flags=lanczos','-c:v','libwebp','-quality','82','-f','webp','pipe:1'],
      {maxBuffer:8*1024*1024,windowsHide:true});
    if(bytes.toString('ascii',8,12)!=='WEBP') throw Error('Gagal mengonversi '+file);
    fs.writeFileSync(out,bytes);
  }
  register(i,fs.readFileSync(out),[118,129,130].indexOf(i));
  seen.add(file);
  csv.push([c.source.number,c.name,file.replaceAll('\\','/')].map((v,j)=>j?'"'+v.replaceAll('"','""')+'"':v).join(','));
}
// Expansion art is checked in at display size and keyed by physical printing.
const scenarios = [...require('./expansions/oath.json'), ...require('./expansions/caves.json'), ...require('./expansions/paths.json')];
const indices = new Map(scenarios.map((c,i)=>[c.source.number,cards.length+1+i])); // Skip Orc Guard.
const backgrounds = new Map([['MEC102-050',3],['MEC102-051',4]]);
let nextIndex=cards.length+1+scenarios.length;
for (const pack of require('./expansions/catalog.json')) {
  if(!['MEC102','MEC103','MEC104','MEC105','MEC106'].includes(pack.code)) continue;
  for(const c of pack.cards){
    const file = pack.code+'/'+c.printId+'.webp';
    const bytes = fs.readFileSync(path.join(root,file));
    if (bytes.toString('ascii',8,12)!=='WEBP') throw Error('Ilustrasi tidak valid: '+file);
    const i=['MEC103','MEC104'].includes(pack.code)?nextIndex++:indices.get(c.printId)??c.printId;
    register(i,bytes,backgrounds.get(c.printId));
    csv.push([c.printId,'"'+c.name.replaceAll('"','""')+'"','"'+file+'"'].join(','));
  }
}
for(const [data,{selectors,land}] of images){
  const pic=land==null?'url("data:image/webp;base64,'+data+'")':'var(--land'+land+')';
  styles.push(selectors.join(',')+'{--pic:'+pic+'}');
}
fs.writeFileSync(root+'/index.csv','\ufeff'+csv.join('\n'));
module.exports={css:styles.join('\n'),ids};
