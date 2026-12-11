import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const candidates=['royal_queen.glb','royal_rook.glb','royal_bishop.glb','royal_pawn.glb','bishop_mitre.glb'];
export function inspectGlb(bytes,file){
 if(bytes.length<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB header: '+file);
 let json,offset=12,binBytes=0;
 while(offset<bytes.length){
  if(offset+8>bytes.length)throw Error('Truncated GLB chunk: '+file);
  const len=bytes.readUInt32LE(offset),type=bytes.readUInt32LE(offset+4);offset+=8;
  if(len%4||offset+len>bytes.length)throw Error('Invalid GLB chunk length: '+file);
  if(type===0x4e4f534a){if(json||offset!==20)throw Error('Invalid JSON chunk order: '+file);json=JSON.parse(bytes.subarray(offset,offset+len).toString('utf8'));}
  else if(type===0x004e4942)binBytes+=len;
  offset+=len;
 }
 if(!json||json.asset?.version!=='2.0')throw Error('Missing glTF 2.0 JSON: '+file);
 const acc=json.accessors||[],meshes=json.meshes||[],nodes=json.nodes||[];
 const countTriangles=p=>{const n=acc[p.indices??p.attributes?.POSITION]?.count||0;return (p.mode??4)===4?Math.floor(n/3):[5,6].includes(p.mode)?Math.max(0,n-2):0};
 const triangles=meshes.reduce((n,m)=>n+(m.primitives||[]).reduce((a,p)=>a+countTriangles(p),0),0);
 const external=[...(json.buffers||[]),...(json.images||[])].filter(x=>x.uri&&!x.uri.startsWith('data:')).map(x=>x.uri);
 return {file,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),binBytes,
  metadata:{generator:json.asset.generator||null,copyright:json.asset.copyright||null,extras:json.asset.extras||null},
  meshes:meshes.length,nodes:nodes.length,triangles,triangleMetric:'unique mesh primitives; excludes instancing and non-triangle modes',
  skins:(json.skins||[]).map(s=>({name:s.name||null,joints:s.joints?.length||0})),
  skinnedNodes:nodes.filter(n=>n.skin!==undefined&&n.mesh!==undefined).length,
  animations:(json.animations||[]).map(a=>({name:a.name||null,channels:a.channels?.length||0,durationSeconds:Math.max(0,...(a.samplers||[]).map(s=>acc[s.input]?.max?.[0]||0)),targetPaths:[...new Set((a.channels||[]).map(c=>c.target?.path).filter(Boolean))]})),
  materials:(json.materials||[]).map(m=>m.name||null),textures:json.textures?.length||0,
  images:(json.images||[]).map(i=>({name:i.name||null,mimeType:i.mimeType||null,embedded:i.bufferView!==undefined||Boolean(i.uri?.startsWith('data:'))})),
  extensionsRequired:json.extensionsRequired||[],externalResources:external};
}
export async function auditModels(){
 const root=new URL('../',import.meta.url),dir=new URL('model-audit/',root);await mkdir(dir,{recursive:true});
 const report={schema:1,models:[],releasePolicy:'New candidates are audited but not copied to public/dist until source and license are verified.'};
 for(const file of candidates){const info=inspectGlb(await readFile(new URL(file,root)),file);report.models.push({...info,licenseStatus:'unverified'});console.log(file,JSON.stringify({triangles:info.triangles,skins:info.skins.length,animations:info.animations.map(a=>a.name),textures:info.textures,external:info.externalResources}));}
 await writeFile(new URL('report.json',dir),JSON.stringify(report,null,2)+'\n');const publicDir=new URL('public/models/',root);await mkdir(publicDir,{recursive:true});await writeFile(new URL('character-inventory.json',publicDir),JSON.stringify({models:report.models.map(({file,bytes,sha256,triangles,meshes,skins,animations,textures,extensionsRequired,externalResources,licenseStatus})=>({file,bytes,sha256,triangles,meshes,skins,animations,textures,extensionsRequired,externalResources,licenseStatus}))},null,2)+'\n');return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await auditModels();
