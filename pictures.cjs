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
  const pic = 'url("data:image/webp;base64,'+fs.readFileSync(out).toString('base64')+'")';
  const land = [118,129,130].indexOf(i), scenic = land>=0;
  if(scenic) styles.push(':root{--land'+land+':'+pic+'}');
  styles.push('.artNo'+i+'{--pic:'+(scenic?'var(--land'+land+')':pic)+'}');
  ids.push(i);
  seen.add(file);
  csv.push([c.source.number,c.name,file.replaceAll('\\','/')].map((v,j)=>j?'"'+v.replaceAll('"','""')+'"':v).join(','));
}
// Expansion art is checked in at display size and keyed by physical printing.
const durin = require('./expansions/catalog.json').find(p => p.code==='MEC103');
for (const c of durin.cards) {
  const file = 'MEC103/'+c.printId+'.webp';
  const bytes = fs.readFileSync(path.join(root,file));
  if (bytes.toString('ascii',8,12)!=='WEBP') throw Error('Ilustrasi tidak valid: '+file);
  const i = 189+Number(c.number);
  ids.push(i);
  styles.push('.artNo'+i+'{--pic:url("data:image/webp;base64,'+bytes.toString('base64')+'")}');
  csv.push([c.printId,'"'+c.name+'"','"'+file+'"'].join(','));
}
fs.writeFileSync(root+'/index.csv','\ufeff'+csv.join('\n'));
module.exports={css:styles.join('\n'),ids};
