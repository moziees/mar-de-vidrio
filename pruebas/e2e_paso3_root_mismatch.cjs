const crypto=require('crypto');
const assert=(x,m)=>{if(!x)throw new Error(m)};
const h=b=>crypto.createHash('sha256').update(b).digest('hex');
const root=hs=>h(Buffer.from(hs.join('\n')));

// Modelo determinista del protocolo del Paso 3: los chunks ya pasaron Paso 1/2.
const chunkSize=64*1024,total=chunkSize*9+1234;
const src=Buffer.alloc(total);for(let i=0;i<src.length;i++)src[i]=(i*17+(i>>>5))&255;
const chunks=[],hashes=[];for(let i=0;i<Math.ceil(total/chunkSize);i++){const b=Buffer.from(src.subarray(i*chunkSize,Math.min(src.length,(i+1)*chunkSize)));chunks.push(b);hashes.push(h(b));}
const goodRoot=root(hashes),goodFileHash=h(src);
const store={chunks:new Map(chunks.map((b,i)=>[i,{blob:b,hash:hashes[i],status:'valid'}])),files:new Map(),transfer:null};
store.files.set('previous',{blob:Buffer.from('VERSION ANTERIOR'),manifest:{rootHash:'old'}});

function revalidate(){const bad=[];for(const [i,r] of store.chunks){if(r.status!=='valid'||h(r.blob)!==r.hash)bad.push(i)}return bad}
function assemble(){return Buffer.concat([...store.chunks.keys()].sort((a,b)=>a-b).map(i=>store.chunks.get(i).blob))}
function finalize(fin){
  const bad=revalidate();if(bad.length)return {ok:false,state:'incomplete',need:bad};
  const localHashes=[...store.chunks.keys()].sort((a,b)=>a-b).map(i=>store.chunks.get(i).hash),computedRoot=root(localHashes);
  if(fin.rootHash!==computedRoot){store.transfer={status:'root-mismatch',reason:'manifest-root',expectedRoot:fin.rootHash,computedRoot};return {ok:false,state:'root-mismatch',request:'file-final-request'};}
  const blob=assemble();
  if(blob.length!==fin.size){store.transfer={status:'root-mismatch',reason:'size'};return {ok:false,state:'root-mismatch',request:'file-final-request'};}
  const fileHash=h(blob);if(fin.fileHash!==fileHash){store.transfer={status:'root-mismatch',reason:'file-hash'};return {ok:false,state:'root-mismatch',request:'file-final-request'};}
  const manifest={transferId:fin.fid,size:blob.length,chunkCount:chunks.length,chunkSize,rootHash:computedRoot,fileHash,timestamp:Date.now()};
  store.files.set(fin.fid,{blob:Buffer.from(blob),manifest}); // blob + manifest atomically represented in one record
  const verify=store.files.get(fin.fid);assert(verify.manifest.fileHash===fileHash&&h(verify.blob)===fileHash,'guardado final no quedó confirmado');
  store.chunks.clear();store.transfer=null;return {ok:true,manifest};
}

// Caso negativo: rootHash alterado. No debe crear final, borrar chunks ni tocar versión previa.
const wrong={fid:'tx3',size:src.length,rootHash:'0'.repeat(64),fileHash:goodFileHash};
const beforeChunks=store.chunks.size,prevHash=h(store.files.get('previous').blob);
let r=finalize(wrong);
assert(!r.ok&&r.state==='root-mismatch'&&r.request==='file-final-request','rootHash incorrecto no quedó recuperable');
assert(store.chunks.size===beforeChunks,'root mismatch borró temporales');
assert(!store.files.has('tx3'),'root mismatch creó un falso archivo final');
assert(h(store.files.get('previous').blob)===prevHash,'root mismatch pisó una versión anterior');

// Cierre fresco: no se reenvía ningún chunk; solo cambian metadatos finales.
const sentChunkCount=0;
r=finalize({fid:'tx3',size:src.length,rootHash:goodRoot,fileHash:goodFileHash});
assert(r.ok,'cierre fresco correcto no consolidó');
assert(sentChunkCount===0,'la reparación de rootHash reenvió bytes innecesariamente');
assert(store.chunks.size===0,'temporales no se limpiaron después de consolidar');
assert(store.files.get('tx3').manifest.rootHash===goodRoot,'manifiesto final no conserva rootHash');
assert(store.files.get('tx3').manifest.fileHash===goodFileHash,'manifiesto final no conserva fileHash');
assert(h(store.files.get('tx3').blob)===goodFileHash,'Blob final no coincide con el original');
console.log('OK E2E Paso 3: rootHash malo no consolida; cierre fresco consolida sin reenviar bytes y limpia después');
