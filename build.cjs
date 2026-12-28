
const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8');
process.chdir(__dirname);
require('node:child_process').execFileSync(process.execPath,
  [require.resolve('typescript/bin/tsc'), '--noEmit'], {stdio:'inherit'});
fs.mkdirSync('dist',{recursive:true});
const pictures=require('./pictures.cjs'),lessons=require('./route.cjs');
let fonts='',license='';
for(let [family,weights] of [['Cinzel',[600]],['Alegreya',[600,700]],['Source Sans 3',[400,500,600,700]]]){
 let f=family.toLowerCase().replaceAll(' ','-'),base='./assets/fonts/'+f+'-';
 license+=family+'\n'+read(base+'LICENSE')+'\n';
 for(let w of weights)fonts+=`@font-face{font-family:'${family}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(base+'latin-'+w+'-normal.woff2').toString('base64')}) format('woff2');}`
}
let grain=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".77" numOctaves="3"/></filter><rect width="100%" height="100%" filter="url(#grain)"/></svg>').toString('base64');
const tracks={};
for (const folder of ['ambience','music','sfx']) {
 const dir='assets/audio/'+folder;
 for (const name of fs.readdirSync(dir).sort().filter(x=>x.endsWith('.mp3'))) {
  const key=name.slice(0,-4);
  if (!/^[a-z_]+$/.test(key)||tracks[key]) throw Error('Nama audio tidak valid: '+name);
  tracks[key]=fs.readFileSync(dir+'/'+name).toString('base64')
 }
}
let html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Lord of the Rings · The Dark of Mirkwood · v1.3.4</title><style>${fonts}:root{--grain:url(data:image/svg+xml;base64,${grain})}${['base.css','table.css','hub.css','scenes.css','release.css','realm.css','forecast.css','planning.css','coach.css','cooperation.css','history.css','expansions/oath.css','catalog.css'].map(read).join('\n')}
${pictures.css}</style></head>
<body><div id="realm" aria-hidden="true"><div class="engraving"></div></div><div id="app"></div><dialog id="modal"></dialog><aside hidden id="tip"></aside>
<script id="soundBank" type="application/json">${JSON.stringify(tracks)}</script>
<script>const data=${JSON.stringify({...require('./cards.json'),catalog:require('./expansions/catalog.json'),oath:require('./expansions/oath.json'),caves:require('./expansions/caves.json'),paths:require('./expansions/paths.json')}).replaceAll('<','\\u003c')};
${read('expansions/oath.js')}
${read('expansions/caves.js')}
${read('expansions/paths.js')}
${require('./scripts/engine-source.cjs')}
${read('art.js')}
${read('coach.js')}
${read('ui.js')}
${read('table.js')}
const lessonData=${JSON.stringify(lessons)},painted=${JSON.stringify(pictures.ids)};
${read('hub.js')}
${read('realm.js')}
${read('catalog.js')}
${read('scenes.js')}
${read('release.js')}
${read('journal.js')}
${read('forecast.js')}
${read('planning.js')}
${read('cooperation.js')}
${read('history.js')}
main8()
</script><!--
${license.replaceAll('--','- -')}
--></body></html>`;
fs.writeFileSync('dist/LOTR-Dark-of-Mirkwood.html',html)
