import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const expected=(await readFile('VERSION','utf8')).trim(), html=await readFile('dist/index.html','utf8'),release=JSON.parse(await readFile('dist/release.json','utf8'));
if(release.version!==expected||!html.includes('PEBA CHESS · '+expected))throw Error('Public release mismatch');
if(!Array.isArray(release.assets)||!release.assets.length)throw Error('Empty asset manifest');
for(const name of [...release.assets,'models/chess_set.gltf','models/chess_set.bin','engine/stockfish-19-lite-single.js','engine/stockfish-19-lite-single.wasm','manifest.webmanifest','sw.js'])if(!(await stat('dist/'+name)).size)throw Error('Empty '+name);
if(!(await readFile('dist/sw.js','utf8')).includes('peba-'+expected))throw Error('Service worker mismatch');
if(createHash('sha256').update(await readFile('dist/models/chess_set.bin')).digest('hex')!=='c73476fd032a2cb4a9c256f70573eed260708132fdc42fec161c6216711560b3')throw Error('Chess geometry mismatch');
for(const id of ['difficultyDiagnostics','difficultyLab','animationDiagnostics','localBattleFile','diagnose'])if(html.includes('id="'+id+'"'))throw Error('Administrative UI leaked: '+id);
for(const file of ['lab.html','studio02.html','battle.html','characters.html','arena.html']){try{await stat('dist/'+file);throw Error('Administrative page published: '+file);}catch(e){if(e.code!=='ENOENT')throw e;}}
console.log('Public release verified:',expected);
